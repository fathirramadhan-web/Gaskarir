import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateExampleAnswer } from '@/services/ai.service'
import { InterviewService } from '@/services/interview.service'
import { ResumeService } from '@/services/resume.service'
import { ProfileService } from '@/services/profile.service'
import {
  validateString,
  ValidationError,
} from '@/lib/utils/validation'

export const dynamic = 'force-dynamic'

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
        console.warn('Could not fetch resume for example answer', err)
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
        console.warn('Could not fetch profile for example answer', err)
      }
    }

    const exampleAnswer = await generateExampleAnswer({
      jobTitle: interview.job_title,
      questionText,
      questionType,
      language: interview.language === 'en' ? 'en' : 'id',
      resumeText: finalContext,
    })

    return NextResponse.json({ 
      data: { answer: exampleAnswer }
    })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to generate example answer:', error)
    return NextResponse.json({ error: 'Gagal bikin contoh jawaban, coba lagi.' }, { status: 500 })
  }
}
