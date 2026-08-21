import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JobTrackerService } from '@/services/job-tracker.service'
import { saveJobSchema } from '@/lib/schemas'

// GET /api/jobs — list saved jobs
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const jobs = await JobTrackerService.listSavedJobs(user.id)
    return NextResponse.json({ data: jobs })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// POST /api/jobs — save a job listing
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const validatedData = saveJobSchema.parse(body)
    const saved = await JobTrackerService.saveListing(user.id, validatedData)
    return NextResponse.json({ data: saved })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
