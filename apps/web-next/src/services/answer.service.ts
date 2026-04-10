import { createClient } from '@/lib/supabase/server'
import type { SubmitAnswerDTO, Database } from '@/types'

type AnswerRow = Database['public']['Tables']['answers']['Row']

export class AnswerService {
  /**
   * Submit an answer for a specific question
   */
  static async submitAnswer(interviewId: string, dto: SubmitAnswerDTO): Promise<AnswerRow> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('answers')
      .insert({
        question_id: dto.questionId,
        interview_id: interviewId,
        transcript: dto.transcript,
        audio_url: dto.audioUrl,
        duration_seconds: dto.durationSeconds,
        filler_word_count: dto.fillerWordCount || this.countFillerWords(dto.transcript),
        words_per_minute: dto.wordsPerMinute || this.calculateWPM(dto.transcript, dto.durationSeconds),
      })
      .select()
      .single()

    if (error) throw error
    if (!data) throw new Error('Failed to submit answer')
    return data as AnswerRow
  }

  /**
   * Get all answers for an interview
   */
  static async getAnswers(interviewId: string): Promise<AnswerRow[]> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('answers')
      .select('*')
      .eq('interview_id', interviewId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return (data || []) as AnswerRow[]
  }

  /**
   * Count filler words (um, uh, ah, eh, emm, etc.) in transcript text
   */
  private static countFillerWords(transcript: string): number {
    const fillerPatterns = /\b(um|uh|ah|eh|emm|hmm|erm|eee|uhh|umm)\b/gi
    const matches = transcript.match(fillerPatterns)
    return matches ? matches.length : 0
  }

  /**
   * Calculate words per minute from transcript and duration
   */
  private static calculateWPM(
    transcript: string,
    durationSeconds?: number
  ): number | null {
    if (!durationSeconds || durationSeconds === 0) return null
    const wordCount = transcript.trim().split(/\s+/).length
    return Math.round((wordCount / durationSeconds) * 60)
  }
}
