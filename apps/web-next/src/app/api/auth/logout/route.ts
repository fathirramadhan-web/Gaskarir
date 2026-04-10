import { NextResponse } from 'next/server'
import { AuthService } from '@/services/auth.service'

export async function POST() {
  try {
    await AuthService.logout()
    return NextResponse.json({ message: 'Logged out successfully' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Logout failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
