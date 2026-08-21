import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { apiHandler, requireAuth, ApiError } from '@/lib/api-handler'
import { extractResumeTextFromFile } from '@/lib/resume-file-extraction'
import { ResumeService } from '@/services/resume.service'
import { extractResumeContent } from '@/services/ai.service'

export const runtime = 'nodejs'

const DEFAULT_EXTRACT_ERROR = 'File CV-nya belum kebaca nih. Coba upload format lain atau file yang lebih jelas ya.'

export const POST = apiHandler(async (
  _request: NextRequest,
  { params }: { params: Promise<Record<string, string>> }
) => {
  const { user, supabase } = await requireAuth()
  const { id } = await params

  // Get the resume record (with ownership check)
  const resume = await ResumeService.getResume(id, user.id)

  // Download the file from Supabase Storage
  const { data: fileData, error: downloadError } = await supabase.storage
    .from('resumes')
    .download(resume.file_url)

  if (downloadError || !fileData) {
    throw new ApiError(500, 'DOWNLOAD_ERROR', 'Gagal mengunduh file CV.')
  }

  const file = new File([fileData], resume.file_name, { type: fileData.type })
  let fileText = ''

  try {
    fileText = await extractResumeTextFromFile(file)
  } catch {
    throw new ApiError(400, 'EXTRACT_ERROR', DEFAULT_EXTRACT_ERROR)
  }

  if (!fileText || fileText.trim().length < 10) {
    throw new ApiError(400, 'EXTRACT_ERROR', DEFAULT_EXTRACT_ERROR)
  }

  // Use AI to extract structured information
  let extractedText = fileText
  let extractedSkills: string[] = []

  if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
    try {
      const extraction = await extractResumeContent(fileText)
      extractedText = extraction.extractedText || extraction.summary || fileText
      extractedSkills = extraction.skills || []
    } catch {
      // Fallback: use raw text and empty skills
    }
  }

  const updated = await ResumeService.updateExtractedData(id, extractedText, extractedSkills)
  return { data: updated }
})
