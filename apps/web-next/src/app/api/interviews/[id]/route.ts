import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'
import {
  validateEnum,
  validateNumber,
  ValidationError,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
} from '@/lib/utils/validation'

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
    return NextResponse.json({ data: interview })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get interview:', error)
    return NextResponse.json({ error: 'Gagal ngambil sesi interview, coba lagi.' }, { status: 500 })
  }
}

export async function PATCH(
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
    const existing = await InterviewService.getInterview(id)
    if (!existing || existing.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const body = await request.json()

    // Whitelist and validate only allowed update fields
    const validatedData: Record<string, unknown> = {}

    if (body.status !== undefined) {
      validatedData.status = validateEnum(
        body.status,
        INTERVIEW_STATUSES,
        'Status interview'
      )
    }

    if (body.interviewType !== undefined) {
      validatedData.interviewType = validateEnum(
        body.interviewType,
        INTERVIEW_TYPES,
        'Tipe interview'
      )
    }

    if (body.questionCount !== undefined) {
      validatedData.questionCount = validateNumber(body.questionCount, {
        label: 'Jumlah pertanyaan',
        min: 1,
        max: 20,
      })
    }

    if (body.currentQuestion !== undefined) {
      validatedData.currentQuestion = validateNumber(body.currentQuestion, {
        label: 'Pertanyaan saat ini',
        min: 0,
        max: 50,
      })
    }

    if (body.durationSeconds !== undefined) {
      validatedData.durationSeconds = validateNumber(body.durationSeconds, {
        label: 'Durasi',
        min: 0,
        max: 36000,  // max 10 hours
      })
    }

    if (body.startedAt !== undefined) {
      validatedData.startedAt = body.startedAt
    }

    if (body.completedAt !== undefined) {
      validatedData.completedAt = body.completedAt
    }

    if (body.language !== undefined) {
      validatedData.language = validateEnum(body.language, ['id', 'en'], 'Bahasa')
    }

    if (body.interviewStyle !== undefined) {
      validatedData.interviewStyle = validateEnum(body.interviewStyle, ['santai', 'profesional', 'teknis'], 'Gaya interview')
    }

    const interview = await InterviewService.updateInterview(id, validatedData)
    return NextResponse.json({ data: interview })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to update interview:', error)
    return NextResponse.json({ error: 'Gagal update sesi interview, coba lagi.' }, { status: 500 })
  }
}

export async function DELETE(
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
    await InterviewService.deleteInterview(id)
    return NextResponse.json({ message: 'Interview deleted' })
  } catch (error: unknown) {
    console.error('[API Error] Failed to delete interview:', error)
    return NextResponse.json({ error: 'Gagal hapus sesi interview, coba lagi.' }, { status: 500 })
  }
}
