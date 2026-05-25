import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { completeAssessment } from '@/lib/assessment-completion'
import { AssessmentService } from '@/services/assessment.service'

// POST /api/assessments/[id]/complete - complete & score
export async function POST(
  _request: NextRequest,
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

    if (assessment.status === 'completed') {
      return NextResponse.json({ data: assessment })
    }

    const completed = await completeAssessment(assessment)
    return NextResponse.json({ data: completed })
  } catch (error: any) {
    console.error('[API] Complete assessment failed:', error)
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya!' }, { status: 500 })
  }
}
