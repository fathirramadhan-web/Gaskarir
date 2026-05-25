import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResultService } from '@/services/result.service'
import { InterviewService } from '@/services/interview.service'
import { ProfileService } from '@/services/profile.service'
import { validateNumber, ValidationError } from '@/lib/utils/validation'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const result = await ResultService.getResult(id)
    return NextResponse.json({ data: result })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get result:', error)
    return NextResponse.json({ error: 'Duh, servernya lagi ngambek nih pas nyiapin hasil evaluasi, coba bentar lagi ya! 🥺' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Read and validate duration from request body (if provided)
    let durationSeconds = 0
    try {
      const body = await request.json()
      durationSeconds = validateNumber(body.durationSeconds, {
        label: 'Durasi',
        min: 0,
        max: 36000, // max 10 hours
        optional: true,
      }) || 0
    } catch (e) {
      if (e instanceof ValidationError) {
        return NextResponse.json({ error: e.message }, { status: 400 })
      }
      // Body may be empty — that's fine, default to 0
    }

    // Mark interview as completed with actual duration
    await InterviewService.completeInterview(id, durationSeconds)

    // Generate the AI result
    const result = await ResultService.generateResult(id, user.id)

    // Record session in profile stats
    await ProfileService.recordSession(user.id)

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error: any) {
    console.error('generateResult error:', error)
    console.error('[API Error] Failed to generate result:', error)
    return NextResponse.json({ error: 'Yah, maaf banget kita gagal bikin hasil evaluasi, ntar dicoba lagi ya kak! 🙏' }, { status: 500 })
  }
}
