import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResultService } from '@/services/result.service'
import { InterviewService } from '@/services/interview.service'
import { ProfileService } from '@/services/profile.service'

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
    const result = await ResultService.getResult(id)
    return NextResponse.json({ data: result })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get result'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(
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

    // Mark interview as completed
    await InterviewService.completeInterview(id, 0)

    // Generate the AI result
    const result = await ResultService.generateResult(id, user.id)

    // Record session in profile stats
    await ProfileService.recordSession(user.id)

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error: any) {
    console.error('generateResult error:', error)
    return NextResponse.json({ error: error.message || 'Failed to generate result', detail: error }, { status: 500 })
  }
}
