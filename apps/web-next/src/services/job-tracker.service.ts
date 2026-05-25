import { createClient } from '@supabase/supabase-js'
import type { JobApplicationStatus } from '@/types'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const JSEARCH_API_KEY = process.env.JSEARCH_API_KEY
const JSEARCH_BASE_URL = 'https://jsearch.p.rapidapi.com'

export const JobTrackerService = {
  // ─── Job Search (JSearch API) ─────────────────────────────
  async searchJobs(query: string, location?: string, jobType?: string) {
    if (!JSEARCH_API_KEY) {
      // Return empty array if no API key
      return []
    }

    try {
      // Force search location to Indonesia
      const cleanLoc = location ? location.replace(/,\s*indonesia/i, '').replace(/indonesia/i, '').trim() : ''
      const params = new URLSearchParams({
        query: cleanLoc ? `${query} ${cleanLoc}` : query,
        country: 'id',
        page: '1',
        num_pages: '1',
      })

      if (jobType) params.set('employment_types', jobType)

      const response = await fetch(`${JSEARCH_BASE_URL}/search?${params}`, {
        headers: {
          'X-RapidAPI-Key': JSEARCH_API_KEY,
          'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
        },
      })

      if (!response.ok) {
        console.error('[JobSearch] API error:', response.status)
        return []
      }

      const result = await response.json()
      const apiJobs = result.data || []

      return apiJobs.map((job: any) => ({
        externalId: job.job_id,
        title: job.job_title,
        company: job.employer_name,
        location: job.job_city ? `${job.job_city}, ${job.job_country}` : job.job_country,
        jobType: job.job_employment_type,
        description: job.job_description,
        requirements: job.job_highlights?.Qualifications || [],
        salaryRange: job.job_min_salary && job.job_max_salary
          ? `${job.job_min_salary} - ${job.job_max_salary} ${job.job_salary_currency || ''}`
          : null,
        applyUrl: job.job_apply_link,
        source: 'JSearch',
      }))
    } catch (error) {
      console.error('[JobSearch] Failed:', error)
      return []
    }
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
        match_breakdown: listing.matchBreakdown as any || null,
        is_saved: true,
      })
      .select()
      .single()

    if (listingError) throw listingError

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

  async updateApplication(appId: string, updates: {
    status?: JobApplicationStatus
    notes?: string
    nextAction?: string
    deadline?: string
    appliedAt?: string
  }) {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (updates.status !== undefined) payload.status = updates.status
    if (updates.notes !== undefined) payload.notes = updates.notes
    if (updates.nextAction !== undefined) payload.next_action = updates.nextAction
    if (updates.deadline !== undefined) payload.deadline = updates.deadline
    if (updates.appliedAt !== undefined) payload.applied_at = updates.appliedAt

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
