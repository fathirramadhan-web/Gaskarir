import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ResumeService } from '@/services/resume.service'
import { extractResumeContent } from '@/services/ai.service'

/**
 * POST /api/resumes/[id]/extract
 * Trigger AI text extraction on an uploaded resume.
 * Downloads the file from Supabase Storage, sends the text to Gemini,
 * and updates the resume record with extracted data.
 */
export async function POST(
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

    // Get the resume record
    const resume = await ResumeService.getResume(id)

    // Download the file from Supabase Storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('resumes')
      .download(resume.file_url)

    if (downloadError || !fileData) {
      return NextResponse.json(
        { error: 'Failed to download resume file' },
        { status: 500 }
      )
    }

    // Detect if the file is an image for OCR
    const isImage = fileData.type.startsWith('image/')
    let imagePart = undefined
    let fileText = ''

    if (isImage) {
      const buffer = await fileData.arrayBuffer()
      const base64 = Buffer.from(buffer).toString('base64')
      imagePart = {
        inlineData: {
          data: base64,
          mimeType: fileData.type
        }
      }
    } else {
      // Convert file to text for AI processing (PDF/Doc/Text)
      fileText = await fileData.text()
    }

    // Use AI to extract structured information
    let extractedText = fileText
    let extractedSkills: string[] = []

    if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
      try {
        const extraction = await extractResumeContent(fileText, imagePart)
        extractedText = extraction.extractedText || extraction.summary || fileText
        extractedSkills = extraction.skills || []
        console.log(`[AI] Extracted ${extractedSkills.length} skills from resume ${id} (OCR: ${isImage})`)
      } catch (err) {
        console.warn('[AI] Failed to extract resume content, using raw text:', err)
        // Fallback: use raw text and empty skills
      }
    }

    // Update the resume record with extracted data
    const updated = await ResumeService.updateExtractedData(
      id,
      extractedText,
      extractedSkills
    )

    return NextResponse.json({ data: updated })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to extract resume'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
