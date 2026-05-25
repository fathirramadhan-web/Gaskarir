import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResumeService } from '@/services/resume.service'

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
    const resume = await ResumeService.getResume(id)
    return NextResponse.json({ data: resume })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get resume:', error)
    return NextResponse.json({ error: 'Yah, maaf banget kita gagal ngambil data CV kamu nih, ntar dicoba lagi ya kak! 🙏' }, { status: 500 })
  }
}

export async function DELETE(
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
    await ResumeService.deleteResume(id)
    return NextResponse.json({ message: 'Resume deleted' })
  } catch (error: unknown) {
    console.error('[API Error] Failed to delete resume:', error)
    return NextResponse.json({ error: 'Yah, maaf banget kita gagal ngapus CV kamu, ntar dicoba lagi ya kak! 🙏' }, { status: 500 })
  }
}
