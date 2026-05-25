import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'
import {
  validateString,
  validateEnum,
  validateNumber,
  ValidationError,
  INDUSTRIES,
  INTERVIEW_TYPES,
} from '@/lib/utils/validation'

const SENIORITY_LEVELS = ['intern', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'] as const

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const interviews = await InterviewService.listInterviews(user.id)
    return NextResponse.json({ data: interviews })
  } catch (error: unknown) {
    console.error('[API Error] Failed to list interviews:', error)
    return NextResponse.json({ error: 'Waduh, sistemnya lagi capek buat ngambil daftar interview, refresh dikit abis itu coba lagi deh. 🚀' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Validate required fields
    const jobTitle = validateString(body.jobTitle, {
      label: 'Posisi pekerjaan',
      min: 2,
      max: 200,
    })!

    const industry = validateEnum(body.industry, INDUSTRIES, 'Industri')!

    // Validate optional fields
    const companyName = validateString(body.companyName, {
      label: 'Nama perusahaan',
      max: 200,
      optional: true,
    })

    const seniorityLevel = validateEnum(
      body.seniorityLevel,
      SENIORITY_LEVELS,
      'Level senioritas',
      { optional: true }
    )

    const jobDescription = validateString(body.jobDescription, {
      label: 'Deskripsi pekerjaan',
      max: 5000,
      optional: true,
    })

    const interviewType = validateEnum(
      body.interviewType,
      INTERVIEW_TYPES,
      'Tipe interview',
      { optional: true }
    )

    const questionCount = validateNumber(body.questionCount, {
      label: 'Jumlah pertanyaan',
      min: 1,
      max: 20,
      optional: true,
    })

    const resumeId = validateString(body.resumeId, {
      label: 'Resume ID',
      max: 100,
      optional: true,
    })
    
    const language = validateEnum(body.language, ['id', 'en'], 'Bahasa', { optional: true }) || 'id'
    const interview = await InterviewService.createInterview(user.id, {
      jobTitle,
      industry,
      companyName,
      seniorityLevel,
      jobDescription,
      interviewType,
      questionCount,
      resumeId,
      language: language as 'id' | 'en'
    })

    return NextResponse.json({ data: interview }, { status: 201 })
  } catch (error: unknown) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[API Error] Failed to create interview:', error)
    return NextResponse.json({ error: 'Yah, maaf banget kita gagal bikin sesi interview, ntar dicoba lagi ya kak! 🙏' }, { status: 500 })
  }
}
