import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractResumeTextFromFile } from '@/lib/resume-file-extraction'
import { ResumeService } from '@/services/resume.service'
import { extractResumeContent } from '@/services/ai.service'

export const runtime = 'nodejs'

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

    const file = new File([fileData], resume.file_name, {
      type: fileData.type,
    })
    const fileText = await extractResumeTextFromFile(file)

    // Use AI to extract structured information
    let extractedText = fileText
    let extractedSkills: string[] = []

    if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
      try {
        const extraction = await extractResumeContent(fileText)
        extractedText = extraction.extractedText || extraction.summary || fileText
        extractedSkills = extraction.skills || []
        console.log(`[AI] Extracted ${extractedSkills.length} skills from resume ${id}`)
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
    console.error('[API Error] Failed to extract resume:', error)
    return NextResponse.json({ error: 'Duh, servernya lagi ngambek nih pas ngebaca data CV kamu, coba bentar lagi ya! 🥺' }, { status: 500 })
  }
}
