import { createClient } from '@/lib/supabase/server'

export class AuthService {
  /**
   * Register a new user with email and password
   */
  static async registerWithEmail(
    email: string,
    password: string,
    fullName?: string
  ) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })

    if (error) throw error
    return data
  }

  /**
   * Login with email and password
   */
  static async loginWithEmail(email: string, password: string) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return data
  }

  /**
   * Login with OAuth provider (Google, GitHub)
   */
  static async loginWithOAuth(
    provider: 'google' | 'github',
    redirectTo: string
  ) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
      },
    })

    if (error) throw error
    return data
  }

  /**
   * Logout current user
   */
  static async logout() {
    const supabase = await createClient()

    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  /**
   * Get current authenticated user
   */
  static async getCurrentUser() {
    const supabase = await createClient()

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) throw error
    return user
  }

  /**
   * Exchange auth code for session (OAuth callback)
   */
  static async exchangeCodeForSession(code: string) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) throw error
    return data
  }

  /**
   * Send password reset email
   */
  static async forgotPassword(email: string, redirectTo: string) {
    const supabase = await createClient()

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    })

    if (error) throw error
  }

  /**
   * Update password for currently authenticated user
   */
  static async resetPassword(newPassword: string) {
    const supabase = await createClient()

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) throw error
  }
}
