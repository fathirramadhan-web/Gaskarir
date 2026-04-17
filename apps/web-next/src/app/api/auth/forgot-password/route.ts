import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { validateEmail, ValidationError } from '@/lib/utils/validation'

/**
 * POST /api/auth/forgot-password
 * Sends a password reset email to the user.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()

    const email = validateEmail(body.email)

    const origin = new URL(request.url).origin
    const redirectTo = `${origin}/api/auth/callback?next=/login?reset=true`

    await AuthService.forgotPassword(email, redirectTo)

    return NextResponse.json({
      message: 'Jika email terdaftar, link reset password telah dikirim.',
    })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    // Don't reveal whether email exists or not
    console.error('Forgot password error:', error)
    return NextResponse.json({
      message: 'Jika email terdaftar, link reset password telah dikirim.',
    })
  }
}
