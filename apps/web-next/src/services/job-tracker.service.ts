import { createClient } from '@supabase/supabase-js'
import type { JobApplicationStatus } from '@/types'
import { spawn } from 'child_process'
import path from 'path'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

type JobSearchResult = Record<string, unknown> & {
  title?: string
  company?: string
  description?: string
  matchScore?: number | null
  matchBreakdown?: unknown
}

export const JobTrackerService = {
  async searchJobs(query: string, location?: string, jobType?: string) {
    return new Promise<JobSearchResult[]>((resolve) => {
      try {
        const scriptPath = path.join(process.cwd(), 'scripts', 'scrape.py')
        const args = [scriptPath, query, location || '', jobType || '']

        console.log(`[JobSearch] Spawning python process: python ${args.join(' ')}`)
        const pythonProcess = spawn('python', args)

        let stdoutData = ''
        let stderrData = ''

        pythonProcess.stdout.on('data', (chunk) => {
          stdoutData += chunk.toString()
        })

        pythonProcess.stderr.on('data', (chunk) => {
          stderrData += chunk.toString()
        })

        pythonProcess.on('close', (code) => {
          if (code !== 0) {
            console.error(`[JobSearch] Python process exited with code ${code}. Error: ${stderrData}`)
            resolve([])
            return
          }

          try {
            const parsed = JSON.parse(stdoutData.trim()) as unknown
            if (parsed && typeof parsed === 'object' && 'error' in parsed) {
              console.error(`[JobSearch] Scraper returned error:`, parsed.error)
              resolve([])
            } else if (Array.isArray(parsed)) {
              resolve(parsed as JobSearchResult[])
            } else {
              resolve([])
            }
          } catch (e: unknown) {
            console.error(`[JobSearch] Failed to parse Python stdout as JSON:`, e, 'Raw stdout:', stdoutData)
            resolve([])
          }
        })

        pythonProcess.on('error', (err) => {
          console.error(`[JobSearch] Failed to start Python process:`, err)
          resolve([])
        })
      } catch (err) {
        console.error(`[JobSearch] Unexpected error running Python process:`, err)
        resolve([])
      }
    })
  },

  // ─── Save job listing ─────────────────────────────────────
  async saveListing(userId: string, listing: {
    externalId?: string
    title: string
    company?: string
    location?: string
    jobType?: string
    description?: string
    requirements?: string[]
    salaryRange?: string
    applyUrl?: string
    source?: string
    matchScore?: number
    matchBreakdown?: Record<string, unknown>
    createApplication?: boolean
  }) {
    const { data: jobListing, error: listingError } = await supabase
      .from('job_listings')
      .insert({
        user_id: userId,
        external_id: listing.externalId || null,
        title: listing.title,
        company: listing.company || null,
        location: listing.location || null,
        job_type: listing.jobType || null,
        description: listing.description || null,
        requirements: listing.requirements || null,
        salary_range: listing.salaryRange || null,
        apply_url: listing.applyUrl || null,
        source: listing.source || null,
        match_score: listing.matchScore ?? null,
        match_breakdown: listing.matchBreakdown || null,
        is_saved: true,
      })
      .select()
      .single()

    if (listingError) throw listingError

    if (listing.createApplication !== false) {
      // Also auto-insert into job_applications so it shows up in the Job Tracker under "Disimpan"
      const { error: appError } = await supabase
        .from('job_applications')
        .insert({
          user_id: userId,
          job_listing_id: jobListing.id,
          title: listing.title,
          company: listing.company || null,
          status: 'saved',
        })

      if (appError) {
        console.error('[saveListing] Failed to auto-create job application:', appError)
      }
    }

    return jobListing
  },

  async listSavedJobs(userId: string) {
    const { data, error } = await supabase
      .from('job_listings')
      .select('*')
      .eq('user_id', userId)
      .eq('is_saved', true)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getJob(jobId: string) {
    const { data, error } = await supabase
      .from('job_listings')
      .select('*')
      .eq('id', jobId)
      .single()

    if (error) throw error
    return data
  },

  async deleteJob(jobId: string) {
    const { error } = await supabase
      .from('job_listings')
      .delete()
      .eq('id', jobId)

    if (error) throw error
  },

  // ─── Job Applications ─────────────────────────────────────
  async createApplication(userId: string, app: {
    jobListingId?: string
    title: string
    company?: string
    status?: JobApplicationStatus
    notes?: string
    appliedAt?: string
    nextAction?: string
    deadline?: string
  }) {
    const { data, error } = await supabase
      .from('job_applications')
      .insert({
        user_id: userId,
        job_listing_id: app.jobListingId || null,
        title: app.title,
        company: app.company || null,
        status: app.status || 'saved',
        notes: app.notes || null,
        applied_at: app.appliedAt || null,
        next_action: app.nextAction || null,
        deadline: app.deadline || null,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async listApplications(userId: string) {
    const { data, error } = await supabase
      .from('job_applications')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getApplication(appId: string) {
    const { data, error } = await supabase
      .from('job_applications')
      .select('*')
      .eq('id', appId)
      .single()

    if (error) throw error
    return data
  },

  async updateApplication(appId: string, updates: {
    status?: JobApplicationStatus
    notes?: string
    nextAction?: string
    deadline?: string
    appliedAt?: string
    interviewSessionId?: string | null
  }) {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (updates.status !== undefined) payload.status = updates.status
    if (updates.notes !== undefined) payload.notes = updates.notes
    if (updates.nextAction !== undefined) payload.next_action = updates.nextAction
    if (updates.deadline !== undefined) payload.deadline = updates.deadline
    if (updates.appliedAt !== undefined) payload.applied_at = updates.appliedAt
    if (updates.interviewSessionId !== undefined) payload.interview_session_id = updates.interviewSessionId

    const { data, error } = await supabase
      .from('job_applications')
      .update(payload)
      .eq('id', appId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteApplication(appId: string) {
    const { error } = await supabase
      .from('job_applications')
      .delete()
      .eq('id', appId)

    if (error) throw error
  },

  // ─── Stats ────────────────────────────────────────────────
  async getStats(userId: string) {
    const { data: apps, error } = await supabase
      .from('job_applications')
      .select('status')
      .eq('user_id', userId)

    if (error) throw error

    const stats = {
      total: apps?.length || 0,
      saved: 0,
      applied: 0,
      interview: 0,
      offer: 0,
      accepted: 0,
      rejected: 0,
    }

    for (const app of (apps || [])) {
      const s = app.status as keyof typeof stats
      if (s in stats) stats[s]++
    }

    return stats
  },
}
