import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateAnswerFeedback } from '@/services/ai.service'
import { InterviewService } from '@/services/interview.service'
import { QuestionService } from '@/services/question.service'
import { ResumeService } from '@/services/resume.service'
import { ProfileService } from '@/services/profile.service'
import {
  validateString,
  validateNumber,
  ValidationError,
} from '@/lib/utils/validation'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // Validate required fields
    const questionText = validateString(body.questionText, {
      label: 'Pertanyaan',
      min: 1,
      max: 5000,
    })!

    const questionType = validateString(body.questionType, {
      label: 'Tipe pertanyaan',
      min: 1,
      max: 50,
    })!

    const transcript = validateString(body.transcript, {
      label: 'Transkrip jawaban',
      min: 1,
      max: 10000,
    })!

    const durationSeconds = validateNumber(body.durationSeconds, {
      label: 'Durasi jawaban',
      min: 0,
      max: 3600,
      optional: true,
    }) || 0

    const isLastQuestion = Boolean(body.isLastQuestion)
    const currentQuestionIndex = Number(body.currentQuestionIndex) || 0

    // Get interview context for job title and language
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    let finalContext: string | undefined
    if (interview.resume_id) {
      try {
        const resume = await ResumeService.getResume(interview.resume_id, user.id)
        if (resume.extracted_text) {
          finalContext = "Candidate CV:\n" + resume.extracted_text
        } else if (resume.extracted_skills) {
          finalContext = "Candidate CV skills:\n" + JSON.stringify(resume.extracted_skills)
        }
      } catch (err) {
        console.warn('Could not fetch resume for answer feedback', err)
      }
    } else {
      try {
        const profile = await ProfileService.getProfile(user.id)
        const profileParts = []
        if (profile.full_name) profileParts.push(`Name: ${profile.full_name}`)
        if (profile.experience_level) profileParts.push(`Experience Level: ${profile.experience_level}`)
        if (profile.skills && profile.skills.length > 0) {
          profileParts.push(`Skills: ${profile.skills.join(', ')}`)
        }
        if (profile.education) profileParts.push(`Education: ${profile.education}`)
        if (profile.career_targets) profileParts.push(`Career Targets: ${profile.career_targets}`)
        if (profileParts.length > 0) {
          finalContext = "User Profile Information:\n" + profileParts.join('\n')
        }
      } catch (err) {
        console.warn('Could not fetch profile for answer feedback', err)
      }
    }

    const askedQuestions = (await QuestionService.getQuestions(id))
      .map((question) => question.question_text)
      .filter(Boolean)

    if (!askedQuestions.includes(questionText)) {
      askedQuestions.push(questionText)
    }

    const feedback = await generateAnswerFeedback({
      jobTitle: interview.job_title,
      questionText,
      questionType,
      transcript,
      durationSeconds,
      language: interview.language === 'en' ? 'en' : 'id',
      generateNextQuestion: !isLastQuestion,
      interviewType: interview.interview_type,
      interviewStyle: (interview as unknown as { interview_style?: string }).interview_style as 'santai' | 'profesional' | 'teknis' | undefined,
      resumeText: finalContext,
      previousQuestions: askedQuestions,
    })
    
    let nextQuestionData = null;
    // Hard cap: never insert beyond the configured question_count.
    const maxOrder = Number((interview as unknown as { question_count?: number }).question_count) || 5;
    const targetOrder = currentQuestionIndex + 2;
    if (!isLastQuestion && feedback.nextQuestionText && targetOrder <= maxOrder) {
      let type = feedback.nextQuestionType || 'behavioral'
      let text = feedback.nextQuestionText

      // HR/behavioral guard: force type and reject clearly technical phrasing.
      // NOTE: keep this filter NARROW — over-aggressive keywords caused every
      // dynamic question to be replaced by the same static fallback (bug:
      // Q3..Q5 identical). Only reject unambiguous technical questions.
      if (interview.interview_type === 'behavioral') {
        const techKeywords = [
          'kode', 'code', 'coding', 'framework', 'algoritma', 'algorithm',
          'stack teknologi', 'database', 'deploy', 'debug', 'test case',
          'arsitektur sistem', 'machine learning model', 'refactor',
          'google gemini', 'openai api', 'llm',
        ]
        const lower = text.toLowerCase()
        const isTechnical =
          techKeywords.some((kw) => lower.includes(kw)) ||
          type === 'technical' ||
          type === 'situational'
        if (isTechnical) {
          // Ask the AI again with an explicit HR-only instruction instead of
          // using a canned fallback (which made repeated questions).
          try {
            const retry = await generateAnswerFeedback({
              jobTitle: interview.job_title,
              questionText,
              questionType,
              transcript,
              durationSeconds,
              language: interview.language === 'en' ? 'en' : 'id',
              generateNextQuestion: true,
              interviewType: 'behavioral',
              interviewStyle: undefined,
              resumeText: undefined, // remove CV context: main drift source
              previousQuestions: askedQuestions.concat(
                '(REMINDER: next question MUST be a general HR topic: motivation, strengths/weaknesses, teamwork, stress handling, career goals. STRICTLY NO technical/situational questions.)'
              ),
            })
            if (retry.nextQuestionText && retry.nextQuestionType !== 'technical') {
              text = retry.nextQuestionText
            }
          } catch {
            // keep original text if retry fails
          }
        }
        type = 'behavioral'
      }

      // Insert only if no question exists at this order yet (double-submit /
      // StrictMode guard). If one exists, return it instead of duplicating.
      const existingAtOrder = (await QuestionService.getQuestions(id)).find(
        (q) => q.question_order === currentQuestionIndex + 2
      )
      if (existingAtOrder) {
        nextQuestionData = existingAtOrder
      } else {
        const newQuestion = await QuestionService.addDynamicQuestion(
          id,
          currentQuestionIndex + 2, // 1-based order, so currentQ (0-based) + 2
          text,
          type
        )
        nextQuestionData = newQuestion
      }
    }

    return NextResponse.json({ 
      data: {
        ...feedback,
        nextQuestion: nextQuestionData
      }
    })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to generate feedback:', error)
    return NextResponse.json({ error: 'Gagal generate feedback, coba lagi.' }, { status: 500 })
  }
}
