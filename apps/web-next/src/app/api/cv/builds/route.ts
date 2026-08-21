import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { CVBuilderService } from '@/services/cv-builder.service'
import { CV_TEMPLATES } from '@/types'
import type { CVBuildData } from '@/types'

const cvBuildSchema = z.object({
  title: z.string().max(200).optional(),
  template: z.enum(CV_TEMPLATES).optional(),
  personalInfo: z.record(z.string(), z.unknown()).optional(),
  summary: z.string().max(5000).optional(),
  experience: z.array(z.record(z.string(), z.unknown())).max(20).optional(),
  education: z.array(z.record(z.string(), z.unknown())).max(10).optional(),
  skills: z.array(z.record(z.string(), z.unknown())).max(50).optional(),
  projects: z.array(z.record(z.string(), z.unknown())).max(20).optional(),
  certifications: z.array(z.record(z.string(), z.unknown())).max(20).optional(),
  custom_sections: z.array(z.record(z.string(), z.unknown())).max(10).optional(),
})

// GET /api/cv/builds — list user's CV builds
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const builds = await CVBuilderService.listBuilds(user.id)
    return NextResponse.json({ data: builds })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// POST /api/cv/builds — create new CV build
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const validatedData = cvBuildSchema.parse(body)
    const build = await CVBuilderService.createBuild(user.id, validatedData as unknown as Partial<CVBuildData>)
    return NextResponse.json({ data: build })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
