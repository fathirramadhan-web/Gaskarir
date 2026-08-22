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
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const acknowledgement = await generateGreetingAcknowledgement({
      jobTitle: interview.job_title,
      interviewerName,
      language: (interview.language === 'en' ? 'en' : 'id'),
    })

    return NextResponse.json({ data: acknowledgement })
  } catch (error: unknown) {
    console.error('[API Error] Failed to generate acknowledgement:', error)
    return NextResponse.json({ error: 'Gagal mulai sesi interview, coba lagi.' }, { status: 500 })
  }
}
