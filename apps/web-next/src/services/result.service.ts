import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { AnswerService } from './answer.service'
import type { Database } from '@/types'

type ResultRow = Database['public']['Tables']['results']['Row']
type FeedbackItemRow = Database['public']['Tables']['feedback_items']['Row']
type AnswerRow = Database['public']['Tables']['answers']['Row']

interface ResultWithFeedback extends ResultRow {
  feedback_items: FeedbackItemRow[]
}

export class ResultService {
  /**
   * Get the result for a completed interview
   */
  static async getResult(interviewId: string): Promise<ResultWithFeedback> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('results')
      .select('*, feedback_items(*)')
      .eq('interview_id', interviewId)
      .single()

    if (error) throw error
    if (!data) throw new Error('Result not found')
    return data as ResultWithFeedback
  }

  /**
   * Generate scoring and feedback for a completed interview.
   *
   * Uses the admin client because results are written by the system,
   * not the user — RLS blocks regular user inserts on results.
   *
   * TODO: Replace scoring logic with actual AI-based analysis
   */
  static async generateResult(interviewId: string, userId: string): Promise<ResultWithFeedback> {
    const adminSupabase = createAdminClient()

    // Get all answers for this interview
    const answers = await AnswerService.getAnswers(interviewId)

    // TODO: Send answers to AI for scoring — for now, use heuristic scoring
    const scores = this.calculatePlaceholderScores(answers)

    // Insert the result
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error: resultError } = await (adminSupabase as any)
      .from('results')
      .insert({
        interview_id: interviewId,
        user_id: userId,
        overall_score: scores.overall,
        situation_score: scores.situation,
        task_score: scores.task,
        action_score: scores.action,
        result_score: scores.result,
        communication_score: scores.communication,
        problem_solving_score: scores.problemSolving,
        leadership_score: scores.leadership,
        adaptability_score: scores.adaptability,
        filler_words_level: scores.fillerWordsLevel,
        pacing_level: scores.pacingLevel,
        skill_radar: scores.skillRadar,
        ai_summary: scores.summary,
      })
      .select()
      .single()

    if (resultError) throw resultError
    if (!result) throw new Error('Failed to create result')
    const typedResult = result as ResultRow

    // Generate feedback items
    const feedbackItems = this.generatePlaceholderFeedback(scores)

    if (feedbackItems.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: feedbackError } = await (adminSupabase as any)
        .from('feedback_items')
        .insert(
          feedbackItems.map((item, index) => ({
            result_id: typedResult.id,
            priority: index + 1,
            title: item.title,
            description: item.description,
            category: item.category,
          }))
        )

      if (feedbackError) throw feedbackError
    }

    // Return the result with feedback
    return this.getResult(interviewId)
  }

  /**
   * Placeholder scoring based on answer metrics
   */
  private static calculatePlaceholderScores(answers: AnswerRow[]) {
    const totalAnswers = answers.length
    if (totalAnswers === 0) {
      return this.getDefaultScores()
    }

    const totalFillers = answers.reduce(
      (sum, a) => sum + a.filler_word_count,
      0
    )
    const avgWPM =
      answers.reduce((sum, a) => sum + (a.words_per_minute || 130), 0) /
      totalAnswers
    const avgLength =
      answers.reduce(
        (sum, a) => sum + a.transcript.split(/\s+/).length,
        0
      ) / totalAnswers

    const fillerPenalty = Math.min(totalFillers * 2, 30)
    const lengthBonus = Math.min(avgLength / 5, 20)
    const baseScore = 60

    const overall = Math.min(
      100,
      Math.max(0, Math.round(baseScore + lengthBonus - fillerPenalty))
    )

    const fillerWordsLevel =
      totalFillers > totalAnswers * 3
        ? 'high'
        : totalFillers > totalAnswers
          ? 'medium'
          : 'low'

    const pacingLevel =
      avgWPM > 180 ? 'fast' : avgWPM < 100 ? 'slow' : 'optimal'

    return {
      overall,
      situation: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      task: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      action: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      result: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      communication: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      problemSolving: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      leadership: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      adaptability: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      fillerWordsLevel,
      pacingLevel,
      skillRadar: {
        komunikasi: overall + 5,
        'problem-solving': overall - 3,
        leadership: overall - 7,
        adaptasi: overall + 2,
      },
      summary: `Kandidat menunjukkan performa ${overall >= 75 ? 'baik' : overall >= 50 ? 'cukup' : 'perlu peningkatan'} dalam sesi wawancara ini dengan skor keseluruhan ${overall}/100.`,
    }
  }

  private static getDefaultScores() {
    return {
      overall: 0,
      situation: 0,
      task: 0,
      action: 0,
      result: 0,
      communication: 0,
      problemSolving: 0,
      leadership: 0,
      adaptability: 0,
      fillerWordsLevel: 'medium' as const,
      pacingLevel: 'optimal' as const,
      skillRadar: {},
      summary: 'Tidak ada jawaban yang ditemukan untuk dinilai.',
    }
  }

  private static generatePlaceholderFeedback(
    scores: ReturnType<typeof this.calculatePlaceholderScores>
  ) {
    const feedback: { title: string; description: string; category: string }[] = []

    if (scores.fillerWordsLevel === 'high') {
      feedback.push({
        title: 'Kurangi Kata Pengisi',
        description: 'Latihan jeda 2 detik daripada menggunakan kata "um" atau "eh" saat berpikir.',
        category: 'communication',
      })
    }

    if (scores.overall < 75) {
      feedback.push({
        title: 'Perkuat Struktur STAR',
        description: 'Pastikan setiap jawaban memiliki Situation, Task, Action, dan Result yang jelas.',
        category: 'structure',
      })
    }

    if (scores.pacingLevel === 'fast') {
      feedback.push({
        title: 'Perlambat Kecepatan Bicara',
        description: 'Cobalah bicara lebih pelan agar interviewer dapat menangkap poin-poin penting.',
        category: 'delivery',
      })
    }

    if (feedback.length === 0) {
      feedback.push({
        title: 'Pertahankan Kualitas',
        description: 'Performa Anda sudah baik. Terus praktik untuk menjaga konsistensi.',
        category: 'content',
      })
    }

    return feedback
  }
}
