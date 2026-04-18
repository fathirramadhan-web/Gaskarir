import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateGreetingAcknowledgement } from '@/services/ai.service'
import { InterviewService } from '@/services/interview.service'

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
    const interviewerName = body.interviewerName || 'Pewawancara'

    // Get interview context
    const interview = await InterviewService.getInterview(id)

    const acknowledgement = await generateGreetingAcknowledgement({
      jobTitle: interview.job_title,
      interviewerName,
      language: (interview as any).language || 'id',
    })

    return NextResponse.json({ data: acknowledgement })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate acknowledgement'
    console.error('[Acknowledge API]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
