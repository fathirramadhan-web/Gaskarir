import { redirect } from 'next/navigation'
import { completeAssessment } from '@/lib/assessment-completion'
import { getAssessmentTiming } from '@/lib/assessment-time'
import { createClient } from '@/lib/supabase/server'
import { AssessmentService } from '@/services/assessment.service'
import AssessmentSessionClient from './client'


export default async function AssessmentSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  let assessment
  try {
    assessment = await AssessmentService.getById(id)
  } catch {
    redirect('/dashboard')
  }

  if (!assessment || assessment.user_id !== user.id) {
    redirect('/dashboard')
  }

  if (assessment.status === 'completed') {
    redirect(`/assessment/${id}/result`)
  }

  const timing = getAssessmentTiming({
    sessionType: assessment.session_type,
    currentSection: assessment.current_section,
    startedAt: assessment.started_at,
  })

  if (timing.expired) {
    await completeAssessment(assessment)
    redirect(`/assessment/${id}/result`)
  }

  return <AssessmentSessionClient id={id} />
}
