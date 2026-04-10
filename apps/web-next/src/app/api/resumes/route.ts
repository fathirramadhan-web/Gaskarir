import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResumeService } from '@/services/resume.service'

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
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const resume = await ResumeService.uploadResume(user.id, file)
    return NextResponse.json({ data: resume }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to upload resume'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
