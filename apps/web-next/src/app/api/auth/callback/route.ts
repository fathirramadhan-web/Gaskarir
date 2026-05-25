import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { createClient } from '@/lib/supabase/server'

/**
 * OAuth/Email verification callback handler.
 * Supabase redirects here after the user authenticates with Google/GitHub/Email link.
 * We exchange the code for a session, check onboarding status, and redirect accordingly.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    try {
      await AuthService.exchangeCodeForSession(code)

      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', user.id)
          .single() as { data: { onboarding_completed: boolean } | null }

        if (profile && !profile.onboarding_completed) {
          return NextResponse.redirect(`${origin}/onboarding`)
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    } catch {
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=no_code`)
}
