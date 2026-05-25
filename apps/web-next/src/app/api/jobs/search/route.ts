import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JobTrackerService } from '@/services/job-tracker.service'
import { calculateJobMatchScore } from '@/services/ai.service'

// POST /api/jobs/search — search + match scoring
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { query, location, jobType, cvText } = await request.json()
    if (!query) return NextResponse.json({ error: 'query is required' }, { status: 400 })

    // Search jobs
    const jobs = await JobTrackerService.searchJobs(query, location, jobType)

    // Calculate match scores if CV text provided
    if (cvText) {
      for (const job of jobs) {
        try {
          const match = await calculateJobMatchScore(cvText, `${job.title} at ${job.company}. ${job.description || ''}`)
          job.matchScore = match.overallMatch
          job.matchBreakdown = match
        } catch {
          job.matchScore = null
        }
      }
    }

    return NextResponse.json({ data: jobs })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
