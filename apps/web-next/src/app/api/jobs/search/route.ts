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

    const body = await request.json().catch(() => ({}))
    const { query, location, jobType, cvText } = body

    // 1. Validasi tipe data dan sanitasi string dasar
    if (!query || typeof query !== 'string' || !query.trim()) {
      return NextResponse.json({ error: 'Kata kunci (query) wajib diisi.' }, { status: 400 })
    }

    // 2. Batasi panjang input untuk mencegah buffer overflow atau penyalahgunaan resource
    const cleanQuery = query.trim().substring(0, 100) // Max 100 karakter
    const cleanLocation = typeof location === 'string' ? location.trim().substring(0, 100) : undefined
    const cleanJobType = typeof jobType === 'string' ? jobType.trim().substring(0, 50) : undefined

    let cleanCvText = undefined
    if (cvText && typeof cvText === 'string') {
      cleanCvText = cvText.substring(0, 30000) // Max 30.000 karakter (~7.500 kata) untuk menghemat limit token Gemini
    }

    // Search jobs using sanitized inputs
    const jobs = await JobTrackerService.searchJobs(cleanQuery, cleanLocation, cleanJobType)

    // Calculate match scores if CV text provided
    if (cleanCvText) {
      for (const job of jobs) {
        try {
          const match = await calculateJobMatchScore(cleanCvText, `${job.title} at ${job.company}. ${job.description || ''}`)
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
