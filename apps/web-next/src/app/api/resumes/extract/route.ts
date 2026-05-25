import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractResumeTextFromFile } from '@/lib/resume-file-extraction'

export const runtime = 'nodejs'

const ALLOWED_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
]

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg']
const MAX_SIZE = 5 * 1024 * 1024
const DEFAULT_EXTRACT_ERROR = 'File CV-nya belum kebaca nih. Coba upload format lain atau file yang lebih jelas ya.'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Upload CV dulu ya, biar bisa kita baca.' }, { status: 400 })
    }

    if (!ALLOWED_MIME.includes(file.type)) {
      const ext = file.name.split('.').pop()?.toLowerCase() || ''
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return NextResponse.json({ error: 'Format file-nya belum support nih. Pakai PDF, DOCX, DOC, PNG, atau JPG ya.' }, { status: 400 })
      }
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File-nya kegedean bestie. Maksimal 5MB ya.' }, { status: 400 })
    }

    try {
      const extractedText = await extractResumeTextFromFile(file)
      return NextResponse.json({ data: { extractedText } })
    } catch (error: unknown) {
      return NextResponse.json(
        { error: getErrorMessage(error, DEFAULT_EXTRACT_ERROR) },
        { status: 400 }
      )
    }
  } catch (error: unknown) {
    console.error('[API] Resume extract failed:', error)
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, server lagi nge-freeze sebentar. Coba baca CV-nya lagi bentar ya.' }, { status: 500 })
  }
}
