'use client'

import { useState, useEffect, useCallback } from 'react'
import type { UserStats } from '@/types'

/**
 * Generic fetch hook with loading/error states
 */
function useApi<T>(url: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    if (!url) { setLoading(false); return }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(url)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Request failed')
      setData(json.data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Waduh, ada error misterius nih. Coba bentar lagi ya! 🫠')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refetch: fetchData }
}

/**
 * Fetch dashboard stats
 */
export function useDashboardStats() {
  return useApi<UserStats>('/api/analytics?type=stats')
}

/**
 * Fetch score history for charts
 */
export function useScoreHistory(limit = 20) {
  return useApi<Array<{ overall_score: number; created_at: string }>>(
    `/api/analytics?type=history&limit=${limit}`
  )
}

/**
 * Fetch recent interview sessions
 */
export function useRecentSessions(limit = 10) {
  return useApi<Array<{
    id: string
    job_title: string
    company_name: string | null
    industry: string
    status: string
    created_at: string
    score: number
  }>>(`/api/analytics?type=recent&limit=${limit}`)
}

/**
 * Fetch all interviews
 */
export function useInterviews() {
  return useApi<Array<{
    id: string
    job_title: string
    company_name: string | null
    industry: string
    job_description: string | null
    status: string
    created_at: string
    question_count: number
  }>>('/api/interviews')
}

/**
 * Fetch single interview details
 */
export function useInterview(id: string | null) {
  return useApi<{
    id: string
    job_title: string
    company_name: string | null
    industry: string
    interview_type: string
    status: string
    question_count: number
    current_question: number
    resume_id: string | null
    language?: 'id' | 'en'
  }>(id ? `/api/interviews/${id}` : null)
}

/**
 * Fetch questions for an interview
 */
export function useQuestions(interviewId: string | null) {
  return useApi<Array<{
    id: string
    question_order: number
    question_text: string
    question_type: string
  }>>(interviewId ? `/api/interviews/${interviewId}/questions` : null)
}

/**
 * Fetch result for an interview
 */
export function useResult(interviewId: string | null) {
  return useApi<{
    id: string
    overall_score: number
    situation_score: number
    task_score: number
    action_score: number
    result_score: number
    communication_score: number
    problem_solving_score: number
    leadership_score: number
    adaptability_score: number
    filler_words_level: string
    pacing_level: string
    skill_radar: Record<string, number> | null
    ai_summary: string | null
    feedback_items: Array<{
      id: string
      priority: number
      title: string
      description: string
      category: string
    }>
  }>(interviewId ? `/api/interviews/${interviewId}/result` : null)
}

/**
 * Fetch user's resumes
 */
export function useResumes() {
  return useApi<Array<{
    id: string
    file_name: string
    file_url: string
    extracted_text: string | null
    extracted_skills: unknown
    created_at: string
  }>>('/api/resumes')
}

/**
 * Submit an answer (imperative, not a hook)
 */
export async function submitAnswer(
  interviewId: string,
  questionId: string,
  transcript: string,
  durationSeconds?: number
) {
  const res = await fetch(`/api/interviews/${interviewId}/answers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, transcript, durationSeconds }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to submit answer')
  return json.data
}

/**
 * Get AI interviewer feedback for an answer (imperative)
 */
export async function getAnswerFeedback(
  interviewId: string,
  questionText: string,
  questionType: string,
  transcript: string,
  durationSeconds: number,
  isLastQuestion?: boolean,
  currentQuestionIndex?: number
): Promise<{ 
  comment: string; 
  sentiment: string;
  nextQuestion?: {
    id: string;
    question_order: number;
    question_text: string;
    question_type: string;
  }
}> {
  const res = await fetch(`/api/interviews/${interviewId}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionText, questionType, transcript, durationSeconds, isLastQuestion, currentQuestionIndex }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to get feedback')
  return json.data
}


/**
 * Generate result for a completed interview (imperative)
 */
export async function generateResult(interviewId: string, durationSeconds?: number) {
  const res = await fetch(`/api/interviews/${interviewId}/result`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ durationSeconds }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to generate result')
  return json.data
}

/**
 * Start an interview (imperative)
 */
export async function startInterview(interviewId: string) {
  const res = await fetch(`/api/interviews/${interviewId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'in_progress', startedAt: new Date().toISOString() }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to start interview')
  return json.data
}

/**
 * Upload a resume file (imperative)
 */
export async function uploadResume(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/resumes', {
    method: 'POST',
    body: formData,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to upload resume')
  return json.data
}

/**
 * Trigger AI text extraction on an uploaded resume (imperative)
 */
export async function extractResumeText(resumeId: string) {
  const res = await fetch(`/api/resumes/${resumeId}/extract`, {
    method: 'POST',
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to extract resume text')
  return json.data
}
/**
 * Trigger AI analysis on a job description or photo (imperative)
 */
export async function analyzeJob(interviewId: string, payload: { jobDescription: string; jobInputType: string; filePath?: string }) {
  const res = await fetch(`/api/interviews/${interviewId}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to analyze job')
  return json.data
}

/**
 * Delete a resume (imperative)
 */
export async function deleteResume(resumeId: string) {
  const res = await fetch(`/api/resumes/${resumeId}`, {
    method: 'DELETE',
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to delete resume')
  return json
}

/**
 * Delete an interview (imperative)
 */
export async function deleteInterview(interviewId: string) {
  const res = await fetch(`/api/interviews/${interviewId}`, {
    method: 'DELETE',
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to delete interview')
  return json
}

/**
 * Upload a profile avatar (imperative)
 */
export async function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/profile/avatar', {
    method: 'POST',
    body: formData,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to upload avatar')
  return json.data
}

/**
 * Request password reset email (imperative)
 */
export async function forgotPassword(email: string) {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to send reset email')
  return json
}

/**
 * Reset password with new value (imperative)
 */
export async function resetPassword(password: string) {
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to reset password')
  return json
}

/**
 * Handle QnA Phase question (imperative)
 */
export async function submitQnaQuestion(interviewId: string, questionOrStatement: string): Promise<{ answer: string; shouldEnd: boolean }> {
  const res = await fetch(`/api/interviews/${interviewId}/qna`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionOrStatement }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to submit QnA question')
  return json.data
}

/**
 * Get Example Answer for a Question (imperative)
 */
export async function getExampleAnswer(
  interviewId: string,
  questionText: string,
  questionType: string
): Promise<{ answer: string }> {
  const res = await fetch(`/api/interviews/${interviewId}/example`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionText, questionType }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Failed to get example answer')
  return json.data
}
