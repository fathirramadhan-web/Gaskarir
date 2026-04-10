import { createClient } from '@/lib/supabase/server'
import type { CreateInterviewDTO, UpdateInterviewDTO, Database } from '@/types'

type InterviewRow = Database['public']['Tables']['interviews']['Row']

export class InterviewService {
  /**
   * List all interviews for a user (with result scores)
   */
  static async listInterviews(userId: string): Promise<InterviewRow[]> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('interviews')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data || []) as InterviewRow[]
  }

  /**
   * Get a single interview with full details
   */
  static async getInterview(interviewId: string): Promise<InterviewRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('interviews')
      .select('*')
      .eq('id', interviewId)
      .single()

    if (error) throw error
    if (!data) throw new Error('Interview not found')
    return data as InterviewRow
  }

  /**
   * Create a new interview session
   */
  static async createInterview(userId: string, dto: CreateInterviewDTO): Promise<InterviewRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('interviews')
      .insert({
        user_id: userId,
        job_title: dto.jobTitle,
        company_name: dto.companyName,
        industry: dto.industry,
        seniority_level: dto.seniorityLevel || 'junior',
        job_description: dto.jobDescription,
        interview_type: dto.interviewType || 'behavioral',
        question_count: dto.questionCount || 10,
        resume_id: dto.resumeId,
        status: 'setup',
      })
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Failed to create interview')
    return data as InterviewRow
  }

  /**
   * Update interview status or progress
   */
  static async updateInterview(
    interviewId: string,
    dto: UpdateInterviewDTO
  ): Promise<InterviewRow> {
    const supabase = await createClient()

    const updateData: Record<string, unknown> = {}
    if (dto.status !== undefined) updateData.status = dto.status
    if (dto.currentQuestion !== undefined)
      updateData.current_question = dto.currentQuestion
    if (dto.durationSeconds !== undefined)
      updateData.duration_seconds = dto.durationSeconds
    if (dto.startedAt !== undefined) updateData.started_at = dto.startedAt
    if (dto.completedAt !== undefined)
      updateData.completed_at = dto.completedAt

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('interviews')
      .update(updateData)
      .eq('id', interviewId)
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Interview not found')
    return data as InterviewRow
  }

  /**
   * Delete (cancel) an interview
   */
  static async deleteInterview(interviewId: string) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('interviews')
      .delete()
      .eq('id', interviewId)

    if (error) throw error
  }

  /**
   * Start an interview (set status to in_progress)
   */
  static async startInterview(interviewId: string) {
    return this.updateInterview(interviewId, {
      status: 'in_progress',
      startedAt: new Date().toISOString(),
    })
  }

  /**
   * Complete an interview
   */
  static async completeInterview(
    interviewId: string,
    durationSeconds: number
  ) {
    return this.updateInterview(interviewId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
      durationSeconds,
    })
  }
}
