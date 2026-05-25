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
    const questions = await QuestionService.getQuestions(id)
    return NextResponse.json({ data: questions })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get questions:', error)
    return NextResponse.json({ error: 'Waduh, sistemnya lagi capek buat ngambil daftar soal, refresh dikit abis itu coba lagi deh. 🚀' }, { status: 500 })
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

    const questions = await QuestionService.generateQuestions(id, {
      jobTitle: interview.job_title,
      industry: interview.industry,
      jobDescription: interview.job_description || undefined,
      interviewType: interview.interview_type,
      questionCount: interview.question_count,
      language: (interview as any).language || 'id',
    })

    return NextResponse.json({ data: questions }, { status: 201 })
  } catch (error: unknown) {
    console.error('[API Error] Failed to generate questions:', error)
    return NextResponse.json({ error: 'Duh, servernya lagi ngambek nih pas bikin soal, coba bentar lagi ya! 🥺' }, { status: 500 })
  }
}
