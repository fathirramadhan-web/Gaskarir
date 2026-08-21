import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AnswerService } from '@/services/answer.service'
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
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const body = await request.json()

    // Validate required fields
    const questionId = validateString(body.questionId, {
      label: 'Question ID',
      min: 1,
      max: 100,
    })!

    const transcript = validateString(body.transcript, {
      label: 'Transkrip jawaban',
      min: 1,
      max: 10000,
    })!

    // Validate optional fields
    const durationSeconds = validateNumber(body.durationSeconds, {
      label: 'Durasi jawaban',
      min: 0,
      max: 3600, // max 1 hour per answer
      optional: true,
    })

    const fillerWordCount = validateNumber(body.fillerWordCount, {
      label: 'Jumlah filler words',
      min: 0,
      max: 1000,
      optional: true,
    })

    const wordsPerMinute = validateNumber(body.wordsPerMinute, {
      label: 'Words per minute',
      min: 0,
      max: 500,
      optional: true,
    })

    const answer = await AnswerService.submitAnswer(id, {
      questionId,
      transcript,
      durationSeconds,
      fillerWordCount,
      wordsPerMinute,
    })

    return NextResponse.json({ data: answer }, { status: 201 })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to submit answer:', error)
    return NextResponse.json({ error: 'Gagal nyimpen jawaban, coba lagi.' }, { status: 500 })
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const answers = await AnswerService.getAnswers(id)
    return NextResponse.json({ data: answers })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get answers:', error)
    return NextResponse.json({ error: 'Gagal ngambil data jawaban, coba lagi.' }, { status: 500 })
  }
}
