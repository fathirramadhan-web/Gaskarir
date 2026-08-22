import { createClient } from '@/lib/supabase/server'

export interface SavedSearch {
  id: string
  query: string
  location: string | null
  use_cv: boolean
  min_match: number
  last_seen_external_ids: string[]
  new_count: number
  last_run_at: string | null
  created_at: string
}

export const SavedSearchService = {
  async list(userId: string): Promise<SavedSearch[]> {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('job_saved_searches')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data || []) as SavedSearch[]
  },

  async create(userId: string, input: { query: string; location?: string; useCv?: boolean; minMatch?: number }): Promise<SavedSearch> {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('job_saved_searches')
      .insert({
        user_id: userId,
        query: input.query,
        location: input.location || null,
        use_cv: input.useCv ?? false,
        min_match: input.minMatch ?? 70,
      })
      .select()
      .single()
    if (error) throw error
    return data as SavedSearch
  },

  async remove(userId: string, id: string): Promise<void> {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('job_saved_searches')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },

  async markRun(userId: string, id: string, seenIds: string[], newCount: number): Promise<void> {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('job_saved_searches')
      .update({
        last_seen_external_ids: seenIds,
        new_count: newCount,
        last_run_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },
}
