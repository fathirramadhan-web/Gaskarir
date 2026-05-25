import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractResumeTextFromFile } from '@/lib/resume-file-extraction'
import { analyzeCVForATS } from '@/services/ai.service'
import { CVBuilderService } from '@/services/cv-builder.service'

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

    let cvText = ''
    let jobDescription = ''
    let fileName = 'Uploaded CV'

    const contentType = request.headers.get('content-type') || ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('file') as File | null
      jobDescription = (formData.get('jobDescription') as string) || ''

      if (!file) {
        return NextResponse.json({ error: 'Upload CV dulu ya, biar bisa kita bedah bareng.' }, { status: 400 })
      }

      if (!ALLOWED_MIME.includes(file.type)) {
        const ext = file.name.split('.').pop()?.toLowerCase() || ''
        if (!ALLOWED_EXTENSIONS.includes(ext)) {
          return NextResponse.json({ error: 'Format file-nya belum support nih. Pakai PDF, DOCX, DOC, PNG, atau JPG ya.' }, { status: 400 })
        }
      }

      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: `File-nya kegedean bestie (${(file.size / 1024 / 1024).toFixed(1)}MB). Maksimal 5MB ya.` }, { status: 400 })
      }

      fileName = file.name

      try {
        cvText = await extractResumeTextFromFile(file)
      } catch (error: unknown) {
        return NextResponse.json({ error: getErrorMessage(error, DEFAULT_EXTRACT_ERROR) }, { status: 400 })
      }

      if (!cvText || cvText.trim().length < 10) {
        return NextResponse.json({ error: DEFAULT_EXTRACT_ERROR }, { status: 400 })
      }
    } else {
      const body = await request.json()
      cvText = body.cvText
      jobDescription = body.jobDescription || ''
      fileName = body.fileName || 'Uploaded CV'

      if (!cvText) {
        return NextResponse.json({ error: 'cvText is required' }, { status: 400 })
      }
    }

    const analysis = await analyzeCVForATS(cvText, jobDescription || undefined)

    const saved = await CVBuilderService.saveAnalysis(user.id, {
      fileName,
      cvText,
      jobDescription,
      ...analysis,
    })

    return NextResponse.json({ data: { ...saved, ...analysis } })
  } catch (error: unknown) {
    console.error('[API] CV analyze failed:', error)
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, server lagi nge-freeze sebentar. Coba analisis CV-nya lagi bentar ya.' }, { status: 500 })
  }
}
