import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'

/**
 * OAuth callback handler.
 * Supabase redirects here after the user authenticates with Google/GitHub.
 * We exchange the code for a session and redirect to the dashboard.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    try {
      await AuthService.exchangeCodeForSession(code)
      return NextResponse.redirect(`${origin}${next}`)
    } catch {
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=no_code`)
}
