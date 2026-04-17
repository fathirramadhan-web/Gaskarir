import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ProfileService } from '@/services/profile.service'
import {
  validateString,
  validateStringArray,
  validateEnum,
  ValidationError,
  EXPERIENCE_LEVELS,
} from '@/lib/utils/validation'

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

    // Validate onboarding fields
    const fullName = validateString(body.fullName, {
      label: 'Nama lengkap',
      min: 2,
      max: 100,
      optional: true,
    })

    const experienceLevel = validateEnum(
      body.experienceLevel,
      EXPERIENCE_LEVELS,
      'Level pengalaman',
      { optional: true }
    )

    const education = validateString(body.education, {
      label: 'Pendidikan',
      max: 500,
      optional: true,
    })

    const careerTargets = validateString(body.careerTargets, {
      label: 'Target karir',
      max: 1000,
      optional: true,
    })

    const skills = validateStringArray(body.skills, {
      label: 'Skills',
      maxItems: 30,
      maxItemLength: 100,
      optional: true,
    })

    // Map onboarding form data to profile update DTO
    const profile = await ProfileService.updateProfile(user.id, {
      fullName,
      experienceLevel,
      education,
      careerTargets,
      skills,
    })

    return NextResponse.json(
      { data: profile, message: 'Onboarding completed successfully' },
      { status: 200 }
    )
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Failed to save onboarding data'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
