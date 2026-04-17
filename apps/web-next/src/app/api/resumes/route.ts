import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResumeService } from '@/services/resume.service'
import {
  validateFileUpload,
  ValidationError,
  RESUME_ALLOWED_TYPES,
  RESUME_MAX_SIZE,
} from '@/lib/utils/validation'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const resumes = await ResumeService.listResumes(user.id)
    return NextResponse.json({ data: resumes })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to list resumes'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const rawFile = formData.get('file') as File | null

    // Validate file type and size
    const file = validateFileUpload(rawFile, {
      allowedTypes: RESUME_ALLOWED_TYPES,
      maxSizeBytes: RESUME_MAX_SIZE,
      label: 'Resume',
    })

    const resume = await ResumeService.uploadResume(user.id, file)
    return NextResponse.json({ data: resume }, { status: 201 })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Failed to upload resume'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
