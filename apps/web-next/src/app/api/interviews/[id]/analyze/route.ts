import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'
import { analyzeJobDescription } from '@/services/ai.service'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { jobDescription, jobInputType, filePath } = body

    let finalJobDescription = jobDescription
    let imagePart = undefined

    // If it's a photo, we need to get the file data for AI
    if (jobInputType === 'photo' && filePath) {
      const { data: fileData, error: downloadError } = await supabase.storage
        .from('resumes') // Using existing bucket for now
        .download(filePath)

      if (!downloadError && fileData) {
        const buffer = await fileData.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        imagePart = {
          inlineData: {
            data: base64,
            mimeType: fileData.type || 'image/jpeg'
          }
        }
      }
    }

    // Call AI to analyze
    const analysis = await analyzeJobDescription(finalJobDescription || '', imagePart)

    // Format the analysis back into a string that the frontend parser understands
    const formattedDescription = `[${analysis.jobTitle.toUpperCase()}] - [${analysis.companyName.toUpperCase()}]
Lokasi: ${analysis.location}, ${analysis.jobType}

Deskripsi:
${analysis.jobDescription}

Requirements:
${analysis.requirements.map(r => `- ${r}`).join('\n')}

Responsibilities:
${analysis.responsibilities.map(r => `- ${r}`).join('\n')}

Skills:
${analysis.skills.map(s => `- ${s}`).join('\n')}
`

    // Update the interview record
    const updated = await InterviewService.updateInterview(id, {
      jobTitle: analysis.jobTitle,
      companyName: analysis.companyName,
      industry: analysis.industry.toLowerCase(),
      jobDescription: formattedDescription
    })

    return NextResponse.json({ data: updated })
  } catch (error: unknown) {
    console.error('[API] Job Analysis Error:', error)
    console.error('[API Error] Failed to analyze job:', error)
    return NextResponse.json({ error: 'Yah, maaf banget kita gagal menganalisis lowongan kerja, ntar dicoba lagi ya kak! 🙏' }, { status: 500 })
  }
}
