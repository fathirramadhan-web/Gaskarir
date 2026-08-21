import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { CVBuilderService } from '@/services/cv-builder.service'
import { CV_TEMPLATES } from '@/types'
import type { CVBuildData } from '@/types'

const cvBuildUpdateSchema = z.object({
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

// GET /api/cv/builds/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const build = await CVBuilderService.getBuild(id)
    if (!build || build.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json({ data: build })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// PUT /api/cv/builds/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const existing = await CVBuilderService.getBuild(id)
    if (!existing || existing.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const body = await request.json()
    const validatedData = cvBuildUpdateSchema.parse(body)
    const build = await CVBuilderService.updateBuild(id, validatedData as unknown as Partial<CVBuildData>)
    return NextResponse.json({ data: build })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// DELETE /api/cv/builds/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const existing = await CVBuilderService.getBuild(id)
    if (!existing || existing.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    await CVBuilderService.deleteBuild(id)
    return NextResponse.json({ message: 'Deleted' })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
