import { createClient } from '@/lib/supabase/server'
import type { UpdateProfileDTO, Database } from '@/types'

type ProfileRow = Database['public']['Tables']['profiles']['Row']

export class ProfileService {
  /**
   * Get profile for the specified user
   */
  static async getProfile(userId: string): Promise<ProfileRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    if (!data) throw new Error('Profile not found')
    return data as ProfileRow
  }

  /**
   * Update profile for the specified user
   */
  static async updateProfile(userId: string, updates: UpdateProfileDTO): Promise<ProfileRow> {
    const supabase = await createClient()

    // Build update payload — only include fields that are explicitly provided
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (updates.fullName !== undefined) updateData.full_name = updates.fullName
    if (updates.avatarUrl !== undefined) updateData.avatar_url = updates.avatarUrl
    if (updates.preferredLanguage !== undefined) updateData.preferred_language = updates.preferredLanguage
    if (updates.experienceLevel !== undefined) updateData.experience_level = updates.experienceLevel
    if (updates.education !== undefined) updateData.education = updates.education
    if (updates.careerTargets !== undefined) updateData.career_targets = updates.careerTargets
    if (updates.skills !== undefined) updateData.skills = updates.skills
    if (updates.desiredSkills !== undefined) updateData.desired_skills = updates.desiredSkills
    if (updates.onboardingCompleted !== undefined) updateData.onboarding_completed = updates.onboardingCompleted

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Profile not found')
    return data as ProfileRow
  }

  /**
   * Increment session count and update streak
   */
  static async recordSession(userId: string): Promise<ProfileRow> {
    const supabase = await createClient()

    // Get current profile to calculate streak
    const profile = await this.getProfile(userId)
    const now = new Date()
    const lastSession = profile.last_session_at
      ? new Date(profile.last_session_at)
      : null

    let newStreak = 1
    if (lastSession) {
      const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
      const lastDate = new Date(Date.UTC(lastSession.getFullYear(), lastSession.getMonth(), lastSession.getDate()))
      const diffDays = Math.round((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))

      if (diffDays === 0) {
        newStreak = Math.max(profile.current_streak, 1)
      } else if (diffDays === 1) {
        newStreak = profile.current_streak + 1
      } else {
        newStreak = 1
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('profiles')
      .update({
        total_sessions: profile.total_sessions + 1,
        current_streak: newStreak,
        last_session_at: now.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Profile not found')
    return data as ProfileRow
  }
}
