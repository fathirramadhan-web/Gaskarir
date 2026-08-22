import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { answerCandidateQuestion } from '@/services/ai.service'
import { InterviewService } from '@/services/interview.service'
import {
  validateString,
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
    const questionOrStatement = validateString(body.questionOrStatement, {
      label: 'Pertanyaan atau pernyataan kandidat',
      min: 1,
      max: 5000,
    })!

    // Get interview context for job title and language
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const response = await answerCandidateQuestion({
      jobTitle: interview.job_title,
      companyName: interview.company_name,
      questionOrStatement,
      language: (interview.language === 'en' ? 'en' : 'id'),
    })

    return NextResponse.json({ data: response })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to answer candidate question:', error)
    return NextResponse.json({ error: 'Gagal jawab pertanyaan, coba lagi.' }, { status: 500 })
  }
}
