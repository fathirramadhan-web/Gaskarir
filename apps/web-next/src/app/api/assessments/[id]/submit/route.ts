import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AssessmentService } from '@/services/assessment.service'
import { scoreWorkingPrincipleAnswer } from '@/services/ai.service'
import { getAssessmentQuestionSection, getAssessmentTiming } from '@/lib/assessment-time'
import { submitAssessmentAnswerSchema } from '@/lib/schemas'

// POST /api/assessments/[id]/submit — submit an answer
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const { questionId, userAnswer, selectedPair, durationSeconds } = submitAssessmentAnswerSchema.parse(body)

    // Get the assessment to check type & ownership (with correct answers for scoring)
    const assessment = await AssessmentService.getByIdWithAnswers(id)
    if (!assessment || assessment.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (assessment.status === 'completed') {
      return NextResponse.json({ error: 'Assessment sudah selesai.' }, { status: 409 })
    }

    const timing = getAssessmentTiming({
      sessionType: assessment.session_type,
      currentSection: assessment.current_section,
      startedAt: assessment.started_at,
    })

    if (timing.expired) {
      return NextResponse.json({ error: 'Waktu assessment sudah habis.' }, { status: 408 })
    }

    let score: number | undefined
    let isCorrect: boolean | undefined

    const question = assessment.questions.find((q: { id: string }) => q.id === questionId)
    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }

    const qCategory = getAssessmentQuestionSection(question, assessment.session_type)

    // Only reject when the whole assessment has expired. Section mismatch based on
    // wall-clock math caused false 409s when users moved between sections quickly.
    if (timing.expired) {
      return NextResponse.json({ error: 'Waktu untuk bagian ini sudah selesai.' }, { status: 409 })
    }

    if (qCategory === 'working_principle') {
      if (question && userAnswer) {
        // Find the selected option's score if it's multiple choice, 
        // or fall back to AI scoring if it's open text
        let foundScore = undefined;
        if (question.options && Array.isArray(question.options)) {
          const selectedOpt = question.options.find((o: { value: string }) => o.value === userAnswer);
          if (selectedOpt && typeof selectedOpt.score === 'number') {
            foundScore = selectedOpt.score;
          }
        }
        
        if (foundScore !== undefined) {
          score = foundScore;
        } else {
          const result = await scoreWorkingPrincipleAnswer({
            questionText: question.question_text,
            idealAnswer: question.correct_answer || '',
            userAnswer,
            language: assessment.language as 'id' | 'en',
          })
          score = result.score
        }
      }
    } else if (qCategory === 'cognitive_iq') {
      // Check correct answer
      if (question) {
        isCorrect = userAnswer === question.correct_answer
        score = isCorrect ? 1 : 0
      }
    }
    // papi_kostick: no scoring per question, just record selected pair

    const answer = await AssessmentService.submitAnswer(id, questionId, {
      userAnswer,
      selectedPair,
      score,
      isCorrect,
      durationSeconds,
    })

    return NextResponse.json({ data: answer })
  } catch (error: unknown) {
    console.error('[API] Submit assessment answer failed:', error)
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
