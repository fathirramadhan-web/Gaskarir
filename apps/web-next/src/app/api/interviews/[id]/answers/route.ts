import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AnswerService } from '@/services/answer.service'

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

    if (!body.questionId || !body.transcript) {
      return NextResponse.json(
        { error: 'questionId and transcript are required' },
        { status: 400 }
      )
    }

    const answer = await AnswerService.submitAnswer(id, body)
    return NextResponse.json({ data: answer }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to submit answer'
    return NextResponse.json({ error: message }, { status: 500 })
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
    const answers = await AnswerService.getAnswers(id)
    return NextResponse.json({ data: answers })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get answers'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
