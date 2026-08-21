import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { CreateInterviewDTO, UpdateInterviewDTO, Database } from '@/types'

/* eslint-disable @typescript-eslint/no-explicit-any -- Supabase generated types do not cover the fallback query shapes used here. */

type InterviewRow = Database['public']['Tables']['interviews']['Row']

function isMissingRelationError(error: unknown) {
  if (!error || typeof error !== 'object') return false

  const dbError = error as { code?: unknown; message?: unknown }
  return dbError.code === '42P01'
    || (typeof dbError.message === 'string' && dbError.message.toLowerCase().includes('does not exist'))
}

export class InterviewService {
  /**
   * List all interviews for a user (with result scores)
   */
  static async listInterviews(userId: string, page = 1, limit = 20): Promise<{ data: InterviewRow[]; total: number }> {
    const supabase = await createClient()
    const offset = (page - 1) * limit

    const selectColumns = 'id, user_id, job_title, company_name, industry, seniority_level, job_description, interview_type, question_count, status, current_question, duration_seconds, resume_id, language, started_at, completed_at, created_at'
    const selectColumnsNoLang = 'id, user_id, job_title, company_name, industry, seniority_level, job_description, interview_type, question_count, status, current_question, duration_seconds, resume_id, started_at, completed_at, created_at'

    let { data, error, count } = await (supabase as any)
      .from('interviews')
      .select(selectColumns, { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // If error because of missing language column, retry without it
    if (error && ((error as any).code === '42703' || error.message?.toLowerCase().includes('column "language"'))) {
      console.warn('[DB] "language" column missing in listInterviews, retrying without it...')
      const retry = await (supabase as any)
        .from('interviews')
        .select(selectColumnsNoLang, { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1)
      data = retry.data
      error = retry.error
      count = retry.count
    }

    if (error) throw error
    return { data: (data || []) as InterviewRow[], total: count || 0 }
  }

  /**
   * Get a single interview with full details
   */
  static async getInterview(interviewId: string): Promise<InterviewRow> {
    const supabase = await createClient()

    const selectColumns = 'id, user_id, job_title, company_name, industry, seniority_level, job_description, interview_type, question_count, status, current_question, duration_seconds, resume_id, language, started_at, completed_at, created_at'
    const selectColumnsNoLang = 'id, user_id, job_title, company_name, industry, seniority_level, job_description, interview_type, question_count, status, current_question, duration_seconds, resume_id, started_at, completed_at, created_at'

    let { data, error } = await (supabase as any)
      .from('interviews')
      .select(selectColumns)
      .eq('id', interviewId)
      .single()

    // If error because of missing language column, retry without it
    if (error && ((error as any).code === '42703' || error.message?.toLowerCase().includes('column "language"'))) {
      console.warn('[DB] "language" column missing in getInterview, retrying without it...')
      const retry = await (supabase as any)
        .from('interviews')
        .select(selectColumnsNoLang)
        .eq('id', interviewId)
        .single()
      data = retry.data
      error = retry.error
    }

    if (error) throw error
    if (!data) throw new Error('Interview not found')
    return data as InterviewRow
  }

  /**
   * Create a new interview session
   */
  static async createInterview(userId: string, dto: CreateInterviewDTO): Promise<InterviewRow> {
    const supabase = await createClient()

    // Build insert object
    const insertData: any = {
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
    }

    // Add language only if present in DTO
    if ((dto as any).language) {
      insertData.language = (dto as any).language
    }
    if ((dto as any).interviewStyle) {
      insertData.interview_style = (dto as any).interviewStyle
    }

    let { data, error } = await (supabase as any)
      .from('interviews')
      .insert(insertData)
      .select()
      .single()

    // If error because of missing column, retry without it
    if (error && ((error as any).code === '42703' || error.message?.toLowerCase().includes('column "language"') || error.message?.toLowerCase().includes('interview_style'))) {
      console.warn('[DB] missing optional column on create, retrying without it...')
      delete insertData.language
      delete insertData.interview_style
      const retry = await (supabase as any)
        .from('interviews')
        .insert(insertData)
        .select()
        .single()
      data = retry.data
      error = retry.error
    }

    if (error) {
      console.error('[DB] Create Interview Error:', error)
      throw error
    }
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
    if (dto.jobTitle !== undefined) updateData.job_title = dto.jobTitle
    if (dto.companyName !== undefined) updateData.company_name = dto.companyName
    if (dto.industry !== undefined) updateData.industry = dto.industry
    if (dto.jobDescription !== undefined)
      updateData.job_description = dto.jobDescription
    if (dto.interviewType !== undefined)
      updateData.interview_type = dto.interviewType
    if (dto.questionCount !== undefined)
      updateData.question_count = dto.questionCount
    if (dto.currentQuestion !== undefined)
      updateData.current_question = dto.currentQuestion
    if (dto.durationSeconds !== undefined)
      updateData.duration_seconds = dto.durationSeconds
    if (dto.startedAt !== undefined) updateData.started_at = dto.startedAt
    if (dto.completedAt !== undefined)
      updateData.completed_at = dto.completedAt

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
    const supabase = createAdminClient()

    const { data: results, error: resultsLookupError } = await (supabase as any)
      .from('results')
      .select('id')
      .eq('interview_id', interviewId)

    if (resultsLookupError) throw resultsLookupError

    const resultIds = ((results || []) as Array<{ id: string }>).map(result => result.id)

    if (resultIds.length > 0) {
      // Delete result children explicitly for databases that were created
      // before ON DELETE CASCADE migrations were applied.
      const { error: questionReviewsError } = await (supabase as any)
        .from('question_reviews')
        .delete()
        .in('result_id', resultIds)

      if (questionReviewsError && !isMissingRelationError(questionReviewsError)) {
        throw questionReviewsError
      }

      const { error: feedbackError } = await (supabase as any)
        .from('feedback_items')
        .delete()
        .in('result_id', resultIds)

      if (feedbackError) throw feedbackError
    }

    const { error: answersError } = await (supabase as any)
      .from('answers')
      .delete()
      .eq('interview_id', interviewId)

    if (answersError) throw answersError

    const { error: questionsError } = await (supabase as any)
      .from('questions')
      .delete()
      .eq('interview_id', interviewId)

    if (questionsError) throw questionsError

    const { error: resultsError } = await (supabase as any)
      .from('results')
      .delete()
      .eq('interview_id', interviewId)

    if (resultsError) throw resultsError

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
