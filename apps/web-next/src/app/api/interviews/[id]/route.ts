import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'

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
    return NextResponse.json({ data: interview })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get interview'
    return NextResponse.json({ error: message }, { status: 500 })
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
    const body = await request.json()
    const interview = await InterviewService.updateInterview(id, body)
    return NextResponse.json({ data: interview })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update interview'
    return NextResponse.json({ error: message }, { status: 500 })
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
    await InterviewService.deleteInterview(id)
    return NextResponse.json({ message: 'Interview deleted' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete interview'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
