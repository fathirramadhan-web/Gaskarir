import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { InterviewService } from '@/services/interview.service'
import InterviewSessionClient from './client'


export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  if (id === 'demo') {
    return <InterviewSessionClient />
  }

  // Server-side auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch interview data on the server
  let interview;
  try {
    interview = await InterviewService.getInterview(id)
  } catch (error) {
    // If interview not found or database error, go to dashboard
    redirect('/dashboard')
  }

  // Server-side redirect
  // If the interview is already finished or started previously, go directly to result.
  if (interview.status === 'in_progress' || interview.status === 'completed') {
    redirect(`/interview/${id}/result`)
  }

  // If status is 'setup' or 'pending', render the client component
  return <InterviewSessionClient />
}
