import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ProfileService } from '@/services/profile.service'

/**
 * POST /api/onboarding
 * Saves onboarding data to the user's profile.
 * Expects JSON body with: fullName, experienceLevel, education, careerTargets, skills
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Map onboarding form data to profile update DTO
    const profile = await ProfileService.updateProfile(user.id, {
      fullName: body.fullName,
      experienceLevel: body.experienceLevel,
      education: body.education,
      careerTargets: body.careerTargets,
      skills: body.skills,
    })

    return NextResponse.json(
      { data: profile, message: 'Onboarding completed successfully' },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save onboarding data'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
