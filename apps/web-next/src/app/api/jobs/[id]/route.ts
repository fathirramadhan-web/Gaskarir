import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JobTrackerService } from '@/services/job-tracker.service'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const job = await JobTrackerService.getJob(id)
    if (!job || job.user_id !== user.id) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ data: job })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    await JobTrackerService.deleteJob(id)
    return NextResponse.json({ message: 'Deleted' })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
