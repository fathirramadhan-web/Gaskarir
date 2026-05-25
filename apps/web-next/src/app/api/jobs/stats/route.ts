import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JobTrackerService } from '@/services/job-tracker.service'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const stats = await JobTrackerService.getStats(user.id)
    return NextResponse.json({ data: stats })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
