import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AssessmentService } from '@/services/assessment.service'

// GET /api/assessments/[id]/review — get review data
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    // Get assessment to verify ownership
    const assessment = await AssessmentService.getById(id)
    if (!assessment || assessment.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const review = await AssessmentService.getReview(id)
    return NextResponse.json({ data: { assessment, review } })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
