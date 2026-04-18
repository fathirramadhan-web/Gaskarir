import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateAnswerFeedback } from '@/services/ai.service'
import { InterviewService } from '@/services/interview.service'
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

    // Get interview context for job title and language
    const interview = await InterviewService.getInterview(id)

    const feedback = await generateAnswerFeedback({
      jobTitle: interview.job_title,
      questionText,
      questionType,
      transcript,
      durationSeconds,
      language: (interview as any).language || 'id',
    })

    return NextResponse.json({ data: feedback })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Failed to generate feedback'
    console.error('[Feedback API]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
