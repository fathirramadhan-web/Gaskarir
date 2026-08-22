import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { completeAssessment } from '@/lib/assessment-completion'
import { ASSESSMENT_SECTION_ORDER, getAssessmentTiming } from '@/lib/assessment-time'
import { AssessmentService } from '@/services/assessment.service'
import type { AssessmentSessionType } from '@/types'

// GET /api/assessments/[id] - get assessment with questions
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const assessment = await AssessmentService.getById(id)

    if (!assessment || assessment.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (assessment.status !== 'completed') {
      const timing = getAssessmentTiming({
        sessionType: assessment.session_type,
        currentSection: assessment.current_section,
        startedAt: assessment.started_at,
      })

      if (timing.expired) {
        const completed = await completeAssessment(assessment)
        return NextResponse.json({ data: completed })
      }
    }

    // Strip correct_answer and explanation from questions before sending to client
    const safeQuestions = (assessment.questions || []).map((q: Record<string, unknown>) => {
      const { correct_answer, explanation, ...safe } = q
      return safe
    })

    return NextResponse.json({ data: { ...assessment, questions: safeQuestions } })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// PATCH /api/assessments/[id] - persist active section timing
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const { currentSection } = body as {
      currentSection?: string
    }

    if (!currentSection || !(ASSESSMENT_SECTION_ORDER as readonly string[]).includes(currentSection) && currentSection !== 'unified') {
      return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
    }

    const assessment = await AssessmentService.getById(id)
    if (!assessment || assessment.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (assessment.status === 'completed') {
      return NextResponse.json({ data: assessment })
    }

    const updated = await AssessmentService.updateSection(id, currentSection)
    return NextResponse.json({ data: updated })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
