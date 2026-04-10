import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'

export async function POST(request: Request) {
  try {
    const { email, password, fullName } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const data = await AuthService.registerWithEmail(email, password, fullName)
    return NextResponse.json(
      { data, message: 'Registration successful. Please check your email for verification.' },
      { status: 201 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
