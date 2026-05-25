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

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await ProfileService.getProfile(user.id)
    return NextResponse.json({ data: profile })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get profile:', error)
    return NextResponse.json({ error: 'Waduh, sistemnya lagi capek buat ngambil data profil kamu, refresh dikit abis itu coba lagi deh. 🚀' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Validate and whitelist only allowed fields
    const validatedData: Record<string, unknown> = {}

    if (body.fullName !== undefined) {
      validatedData.fullName = validateString(body.fullName, {
        label: 'Nama lengkap',
        min: 2,
        max: 100,
        optional: true,
      })
    }

    if (body.experienceLevel !== undefined) {
      validatedData.experienceLevel = validateEnum(
        body.experienceLevel,
        EXPERIENCE_LEVELS,
        'Level pengalaman',
        { optional: true }
      )
    }

    if (body.education !== undefined) {
      validatedData.education = validateString(body.education, {
        label: 'Pendidikan',
        max: 500,
        optional: true,
      })
    }

    if (body.careerTargets !== undefined) {
      validatedData.careerTargets = validateString(body.careerTargets, {
        label: 'Target karir',
        max: 1000,
        optional: true,
      })
    }

    if (body.skills !== undefined) {
      validatedData.skills = validateStringArray(body.skills, {
        label: 'Skills',
        maxItems: 30,
        maxItemLength: 100,
        optional: true,
      })
    }

    if (body.desiredSkills !== undefined) {
      validatedData.desiredSkills = validateStringArray(body.desiredSkills, {
        label: 'Kemampuan yang ingin dikuasai',
        maxItems: 30,
        maxItemLength: 100,
        optional: true,
      })
    }

    if (body.preferredLanguage !== undefined) {
      validatedData.preferredLanguage = validateEnum(
        body.preferredLanguage,
        ['id', 'en'] as const,
        'Bahasa',
        { optional: true }
      )
    }

    const profile = await ProfileService.updateProfile(user.id, validatedData)
    return NextResponse.json({ data: profile })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to update profile:', error)
    return NextResponse.json({ error: 'Hmm, koneksinya lagi galau nih pas nge-update profil kamu, give us a sec terus coba lagi ya! ✨' }, { status: 500 })
  }
}
