import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'
import { analyzeJobDescription } from '@/services/ai.service'

type JobAnalysis = Awaited<ReturnType<typeof analyzeJobDescription>>

const INDUSTRY_VALUES = new Set([
  'technology',
  'finance',
  'healthcare',
  'education',
  'creative',
  'legal',
  'engineering',
  'marketing',
  'hospitality',
  'other',
])

function cleanInline(value: unknown) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

function cleanMultiline(value: unknown) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n')
}

function stripTemplateNoise(value: string) {
  return value
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/^[\-–—•\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function isPlaceholder(value: string) {
  return /\[[^\]]+\]/.test(value) || /^file attached:/i.test(value)
}

function isSectionHeading(value: string) {
  return /^(deskripsi|description|requirements?|kualifikasi|qualifications?|responsibilities|tanggung jawab|skills?|keahlian|lokasi|location)\s*:?\s*$/i.test(value)
}

function sameText(a: string, b: string) {
  return cleanInline(a).toLowerCase() === cleanInline(b).toLowerCase()
}

function titleLooksInvalid(title: string, companyName: string) {
  const value = cleanInline(title)
  if (!value) return true
  if (isPlaceholder(value)) return true
  if (/^(lowongan baru|lowongan dari foto|unknown role|perusahaan|company)$/i.test(value)) return true
  if (companyName && sameText(value, companyName)) return true
  return false
}

function getUsefulLines(text: string) {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(stripTemplateNoise)
    .filter(line => line && !isPlaceholder(line) && !isSectionHeading(line))
}

function inferTitleAndCompany(text: string) {
  const lines = getUsefulLines(text)
  let jobTitle = ''
  let companyName = ''

  for (const line of lines) {
    const labeledTitle = line.match(/^(?:posisi|jabatan|job\s*title|role|lowongan)\s*[:\-]\s*(.+)$/i)
    if (labeledTitle?.[1]) {
      jobTitle = cleanInline(labeledTitle[1])
      break
    }
  }

  for (const line of lines) {
    const labeledCompany = line.match(/^(?:perusahaan|company|nama\s*perusahaan)\s*[:\-]\s*(.+)$/i)
    if (labeledCompany?.[1]) {
      companyName = cleanInline(labeledCompany[1])
      break
    }
  }

  if (!jobTitle || !companyName) {
    const splitLine = lines.find(line => /\s[-–—]\s/.test(line) && line.length <= 140)
    if (splitLine) {
      const [left, ...rightParts] = splitLine.split(/\s[-–—]\s/)
      if (!jobTitle) jobTitle = cleanInline(left)
      if (!companyName) companyName = cleanInline(rightParts.join(' - '))
    }
  }

  if (!jobTitle) {
    jobTitle = lines.find(line => line.length >= 3 && line.length <= 90) || ''
  }

  return { jobTitle, companyName }
}

function cleanList(value: unknown, fallback: string[] = []) {
  const items = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/\n|;|,/)
      : []

  const cleaned = items
    .map(item => stripTemplateNoise(cleanInline(item)))
    .filter(item => item && !isPlaceholder(item))

  return Array.from(new Set(cleaned.length > 0 ? cleaned : fallback))
}

function normalizeIndustry(value: string) {
  const normalized = cleanInline(value).toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_+|_+$/g, '')
  if (INDUSTRY_VALUES.has(normalized)) return normalized
  if (/(tech|software|it|digital|data|product)/.test(normalized)) return 'technology'
  if (/(bank|finance|fintech|accounting|insurance)/.test(normalized)) return 'finance'
  if (/(health|medical|clinic|hospital)/.test(normalized)) return 'healthcare'
  if (/(school|education|training|teacher)/.test(normalized)) return 'education'
  if (/(design|creative|content|media)/.test(normalized)) return 'creative'
  if (/(law|legal)/.test(normalized)) return 'legal'
  if (/(engineer|manufacturing|construction)/.test(normalized)) return 'engineering'
  if (/(market|sales|brand|growth)/.test(normalized)) return 'marketing'
  if (/(hotel|restaurant|hospitality|tourism)/.test(normalized)) return 'hospitality'
  return 'other'
}

function normalizeJobAnalysis(analysis: JobAnalysis, sourceText: string): JobAnalysis {
  const inferred = inferTitleAndCompany(sourceText)
  const companyName = cleanInline(analysis.companyName) || inferred.companyName || 'Unknown'
  const jobTitle = titleLooksInvalid(analysis.jobTitle, companyName)
    ? inferred.jobTitle || 'Unknown Role'
    : cleanInline(analysis.jobTitle)
  const rawDescription = cleanMultiline(sourceText)
  const aiDescription = cleanMultiline(analysis.jobDescription)
  const jobDescription = aiDescription && !sameText(aiDescription, companyName)
    ? aiDescription
    : rawDescription && !/^file attached:/i.test(rawDescription)
      ? rawDescription.slice(0, 1800)
      : `Lowongan ${jobTitle}${companyName !== 'Unknown' ? ` di ${companyName}` : ''}.`

  return {
    ...analysis,
    jobTitle,
    companyName,
    industry: normalizeIndustry(analysis.industry),
    jobDescription,
    requirements: cleanList(analysis.requirements),
    responsibilities: cleanList(analysis.responsibilities),
    location: cleanInline(analysis.location) || 'Unknown',
    jobType: ['full_time', 'part_time', 'contract', 'internship', 'freelance'].includes(analysis.jobType)
      ? analysis.jobType
      : 'full_time',
    skills: cleanList(analysis.skills, ['Komunikasi', 'Problem Solving']),
  }
}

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
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const body = await request.json()
    const { jobDescription, jobInputType, filePath } = body

    const finalJobDescription = jobDescription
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
    const analysis = normalizeJobAnalysis(
      await analyzeJobDescription(finalJobDescription || '', imagePart),
      finalJobDescription || ''
    )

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
      industry: analysis.industry,
      jobDescription: formattedDescription
    })

    return NextResponse.json({ data: updated })
  } catch (error: unknown) {
    console.error('[API Error] Failed to analyze job:', error)
    return NextResponse.json({ error: 'Gagal analisis lowongan kerja, coba lagi.' }, { status: 500 })
  }
}
