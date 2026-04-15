import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types'

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type ResultRow = Database['public']['Tables']['results']['Row']
type InterviewRow = Database['public']['Tables']['interviews']['Row']

export class AnalyticsService {
  /**
   * Get user dashboard statistics
   */
  static async getUserStats(userId: string) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile, error: profileError } = await (supabase as any)
      .from('profiles')
      .select('total_sessions, current_streak')
      .eq('id', userId)
      .single()

    if (profileError) throw profileError
    if (!profile) throw new Error('Profile not found')
    const typedProfile = profile as Pick<ProfileRow, 'total_sessions' | 'current_streak'>

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: results, error: resultsError } = await (supabase as any)
      .from('results')
      .select('overall_score, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (resultsError) throw resultsError
    const safeResults = (results || []) as Pick<ResultRow, 'overall_score' | 'created_at'>[]

    const totalSessions = typedProfile.total_sessions
    const currentStreak = typedProfile.current_streak

    const averageScore =
      safeResults.length > 0
        ? Math.round(
            safeResults.reduce((sum, r) => sum + r.overall_score, 0) /
              safeResults.length
          )
        : 0

    let progressPercentage = 0
    if (safeResults.length >= 2) {
      const recentResults = safeResults.slice(0, Math.min(5, safeResults.length))
      const olderResults = safeResults.slice(
        Math.min(5, safeResults.length),
        Math.min(10, safeResults.length)
      )

      const recentAvg =
        recentResults.reduce((sum, r) => sum + r.overall_score, 0) /
        recentResults.length
      const olderAvg =
        olderResults.length > 0
          ? olderResults.reduce((sum, r) => sum + r.overall_score, 0) /
            olderResults.length
          : recentAvg

      progressPercentage =
        olderAvg > 0
          ? Math.round(((recentAvg - olderAvg) / olderAvg) * 100)
          : 0
    }

    const recentScores = safeResults
      .slice(0, 10)
      .map((r) => r.overall_score)
      .reverse()

    return {
      totalSessions,
      averageScore,
      currentStreak,
      progressPercentage,
      recentScores,
    }
  }

  /**
   * Get score history over time (for progress chart)
   */
  static async getScoreHistory(userId: string, limit = 20) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('results')
      .select('overall_score, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return ((data || []) as Pick<ResultRow, 'overall_score' | 'created_at'>[]).reverse()
  }

  /**
   * Get recent interview sessions for the dashboard table
   */
  static async getRecentSessions(userId: string, limit = 10) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('interviews')
      .select('id, job_title, company_name, industry, status, created_at, results(overall_score)')
      .eq('user_id', userId)
      .in('status', ['completed', 'in_progress'])
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return (data || []).map((row: any) => ({
      id: row.id,
      job_title: row.job_title,
      company_name: row.company_name,
      industry: row.industry,
      status: row.status,
      created_at: row.created_at,
      score: row.results?.[0]?.overall_score || 0
    }))
  }
}
