import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'
import { validateEmail, validatePassword, validateString, ValidationError } from '@/lib/utils/validation'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const email = validateEmail(body.email)
    const password = validatePassword(body.password)
    const fullName = validateString(body.fullName, {
      label: 'Nama lengkap',
      min: 2,
      max: 100,
      optional: true,
    })

    const data = await AuthService.registerWithEmail(email, password, fullName)
    return NextResponse.json(
      { data, message: 'Registration successful. Please check your email for verification.' },
      { status: 201 }
    )
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Registration failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
