import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { QuestionService } from '@/services/question.service'
import { InterviewService } from '@/services/interview.service'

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
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const questions = await QuestionService.getQuestions(id)
    return NextResponse.json({ data: questions })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get questions:', error)
    return NextResponse.json({ error: 'Gagal ngambil daftar soal, coba lagi.' }, { status: 500 })
  }
}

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

    // Get the interview details to build the question generation params
    const interview = await InterviewService.getInterview(id)
    if (!interview || interview.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Guard: questions may already exist (double POST from React StrictMode /
    // retries). Never regenerate — return the existing set to keep it consistent.
    const existing = await QuestionService.getQuestions(id)
    if (existing.length > 0) {
      return NextResponse.json({ data: existing })
    }

    const questions = await QuestionService.generateQuestions(id, {
      jobTitle: interview.job_title,
      industry: interview.industry,
      jobDescription: interview.job_description || undefined,
      interviewType: interview.interview_type,
      interviewStyle: (interview as unknown as { interview_style?: string }).interview_style as 'santai' | 'profesional' | 'teknis' | undefined,
      questionCount: interview.question_count,
      language: interview.language || 'id',
    })

    return NextResponse.json({ data: questions }, { status: 201 })
  } catch (error: unknown) {
    console.error('[API Error] Failed to generate questions:', error)
    return NextResponse.json({ error: 'Gagal bikin soal, coba lagi.' }, { status: 500 })
  }
}
