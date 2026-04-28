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
    
    // Get User Profile for Personalization
    let profileContext = ''
    try {
      const profile = await ProfileService.getProfile(user.id)
      const profileParts = []
      if (profile.full_name) profileParts.push(`Name: ${profile.full_name}`)
      if (profile.experience_level) profileParts.push(`Experience Level: ${profile.experience_level}`)
      if (profile.skills && Array.isArray(profile.skills) && profile.skills.length > 0) {
        profileParts.push(`Skills: ${profile.skills.join(', ')}`)
      }
      if (profile.education && Array.isArray(profile.education) && profile.education.length > 0) {
        const edu = profile.education.map((e: any) => `${e.degree} at ${e.institution}`).join(', ')
        profileParts.push(`Education: ${edu}`)
      }
      if (profile.career_targets && typeof profile.career_targets === 'object') {
        const targets = profile.career_targets as any
        if (targets.industries) profileParts.push(`Target Industries: ${targets.industries.join(', ')}`)
        if (targets.roles) profileParts.push(`Target Roles: ${targets.roles.join(', ')}`)
      }
      if (profileParts.length > 0) {
        profileContext = "User Profile Information:\n" + profileParts.join('\n')
      }
    } catch (err) {
      console.warn('Could not fetch profile for example answer', err)
    }

    let resumeText = undefined
    if (interview.resume_id) {
      try {
        const resume = await ResumeService.getResume(interview.resume_id)
        if (resume.extracted_text) {
          resumeText = resume.extracted_text
        } else if (resume.extracted_skills) {
          resumeText = "Skills: " + JSON.stringify(resume.extracted_skills)
        }
      } catch (err) {
        console.warn('Could not fetch resume for example answer', err)
      }
    }
    
    // Combine profile and resume
    let combinedContext = undefined
    if (resumeText || profileContext) {
      combinedContext = [profileContext, resumeText].filter(Boolean).join('\n\n---\n\n')
    }

    const exampleAnswer = await generateExampleAnswer({
      jobTitle: interview.job_title,
      questionText,
      questionType,
      language: (interview as any).language || 'id',
      resumeText: combinedContext,
    })

    return NextResponse.json({ 
      data: { answer: exampleAnswer }
    })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Failed to generate example answer'
    console.error('[Example API]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
