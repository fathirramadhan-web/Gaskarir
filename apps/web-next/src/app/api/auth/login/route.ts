import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { validateEmail, validatePassword, ValidationError } from '@/lib/utils/validation'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const email = validateEmail(body.email)
    const password = validatePassword(body.password)

    const data = await AuthService.loginWithEmail(email, password)
    return NextResponse.json({ data })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Login failed'
    return NextResponse.json({ error: message }, { status: 401 })
  }
}
