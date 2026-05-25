import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { validatePassword, ValidationError } from '@/lib/utils/validation'

/**
 * POST /api/auth/reset-password
 * Updates the password for the currently authenticated user.
 * The user must have been authenticated via the reset link from email.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()

    const password = validatePassword(body.password)

    await AuthService.resetPassword(password)

    return NextResponse.json({
      message: 'Password berhasil diperbarui.',
    })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to reset password:', error)
    return NextResponse.json({ error: 'Oops! Ada yang nyangkut nih pas ngereset password kamu, coba tap lagi nanti ya. ✌️' }, { status: 500 })
  }
}
