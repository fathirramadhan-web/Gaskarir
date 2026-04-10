import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const interviews = await InterviewService.listInterviews(user.id)
    return NextResponse.json({ data: interviews })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to list interviews'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    if (!body.jobTitle || !body.industry) {
      return NextResponse.json(
        { error: 'jobTitle and industry are required' },
        { status: 400 }
      )
    }

    const interview = await InterviewService.createInterview(user.id, body)
    return NextResponse.json({ data: interview }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create interview'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
