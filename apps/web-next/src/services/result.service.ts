import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { AnswerService } from './answer.service'
import { InterviewService } from './interview.service'
import { QuestionService } from './question.service'
import { analyzeInterviewAnswers } from './ai.service'
import type { Database } from '@/types'

type ResultRow = Database['public']['Tables']['results']['Row']
type FeedbackItemRow = Database['public']['Tables']['feedback_items']['Row']
type QuestionReviewItemRow = Database['public']['Tables']['question_reviews']['Row']
type AnswerRow = Database['public']['Tables']['answers']['Row']
type QuestionRow = Database['public']['Tables']['questions']['Row']

interface ResultWithFeedback extends ResultRow {
  feedback_items: FeedbackItemRow[]
  question_reviews: QuestionReviewItemRow[]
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
      .select('*, feedback_items(*), question_reviews(*)')
      .eq('interview_id', interviewId)
      .single()

    if (error) throw error
    if (!data) throw new Error('Result not found')
    return data as ResultWithFeedback
  }

  /**
   * Generate scoring and feedback for a completed interview using AI.
   *
   * Uses the admin client because results are written by the system,
   * not the user — RLS blocks regular user inserts on results.
   */
  static async generateResult(interviewId: string, userId: string): Promise<ResultWithFeedback> {
    const adminSupabase = createAdminClient()

    // Check if result already exists
    try {
      const existing = await this.getResult(interviewId)
      if (existing) {
        console.log(`[ResultService] Result already exists for ${interviewId}, returning existing.`)
        return existing
      }
    } catch (e) {
      // Ignored: expected to throw if not found
    }

    // Get necessary data
    const interview = await InterviewService.getInterview(interviewId)
    const questions = await QuestionService.getQuestions(interviewId)
    const answers = await AnswerService.getAnswers(interviewId)

    let scores: any

    // Try AI analysis first
    if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
      try {
        console.log(`[AI] Analyzing answers for interview ${interviewId}`)
        scores = await analyzeInterviewAnswers({
          jobTitle: interview.job_title,
          industry: interview.industry,
          seniorityLevel: interview.seniority_level,
          questions: questions.map(q => ({ text: q.question_text, type: q.question_type })),
          answers: answers.map(a => ({
            transcript: a.transcript,
            durationSeconds: a.duration_seconds ?? 0,
            fillerWordCount: a.filler_word_count,
            wordsPerMinute: a.words_per_minute,
          }))
        })
      } catch (err) {
        console.warn('[AI] Failed to analyze answers, using fallback scoring:', err)
        scores = this.calculatePlaceholderScores(answers)
      }
    } else {
      console.log('[AI] GEMINI_API_KEY not set, using fallback scoring')
      scores = this.calculatePlaceholderScores(answers)
    }

    // Determine heuristic levels based on answer metrics (even for AI)
    const totalAnswers = answers.length || 1
    const totalFillers = answers.reduce((sum, a) => sum + a.filler_word_count, 0)
    const avgWPM = answers.reduce((sum, a) => sum + (a.words_per_minute || 130), 0) / totalAnswers

    const fillerWordsLevel = totalFillers > totalAnswers * 3 ? 'high' : totalFillers > totalAnswers ? 'medium' : 'low'
    const pacingLevel = avgWPM > 160 ? 'fast' : avgWPM < 100 ? 'slow' : 'optimal'

    // Insert the result
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error: resultError } = await (adminSupabase as any)
      .from('results')
      .insert({
        interview_id: interviewId,
        user_id: userId,
        overall_score: scores.overallScore ?? scores.overall ?? 0,
        situation_score: scores.situationScore ?? scores.situation ?? 0,
        task_score: scores.taskScore ?? scores.task ?? 0,
        action_score: scores.actionScore ?? scores.action ?? 0,
        result_score: scores.resultScore ?? scores.result ?? 0,
        communication_score: scores.communicationScore ?? scores.communication ?? 0,
        problem_solving_score: scores.problemSolvingScore ?? scores.problemSolving ?? 0,
        leadership_score: scores.leadershipScore ?? scores.leadership ?? 0,
        adaptability_score: scores.adaptabilityScore ?? scores.adaptability ?? 0,
        filler_words_level: fillerWordsLevel,
        pacing_level: pacingLevel,
        skill_radar: scores.skillRadar || {
          komunikasi: scores.communicationScore ?? scores.communication ?? 0,
          'problem-solving': scores.problemSolvingScore ?? scores.problemSolving ?? 0,
          leadership: scores.leadershipScore ?? scores.leadership ?? 0,
          adaptasi: scores.adaptabilityScore ?? scores.adaptability ?? 0,
        },
        ai_summary: scores.summary,
      })
      .select()
      .single()

    if (resultError) throw resultError
    if (!result) throw new Error('Failed to create result')
    const typedResult = result as ResultRow

    // Insert feedback items
    const feedbackItems = scores.feedback || this.generatePlaceholderFeedback(scores)

    if (feedbackItems && feedbackItems.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: feedbackError } = await (adminSupabase as any)
        .from('feedback_items')
        .insert(
          feedbackItems.map((item: any, index: number) => ({
            result_id: typedResult.id,
            priority: index + 1,
            title: item.title,
            description: item.description || item.desc,
            category: item.category,
          }))
        )

      if (feedbackError) throw feedbackError
    }

    if (scores.questionReviews && scores.questionReviews.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: reviewsError } = await (adminSupabase as any)
        .from('question_reviews')
        .insert(
          scores.questionReviews.map((review: any) => ({
            result_id: typedResult.id,
            question_text: review.questionText || 'Pertanyaan',
            user_answer_summary: review.userAnswerSummary || '',
            example_answer: review.exampleAnswer || '',
          }))
        )

      if (reviewsError) throw reviewsError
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

    const totalFillers = answers.reduce((sum, a) => sum + (a.filler_word_count || 0), 0)
    const avgLength = answers.reduce((sum, a) => sum + (a.transcript ? a.transcript.split(/\s+/).length : 0), 0) / totalAnswers

    const fillerPenalty = Math.min(totalFillers * 2, 30)
    const lengthBonus = Math.min(avgLength / 5, 20)
    const baseScore = 60

    const overall = Math.min(100, Math.max(0, Math.round(baseScore + lengthBonus - fillerPenalty))) || 0

    return {
      overallScore: overall,
      situationScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      taskScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      actionScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      resultScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      communicationScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      problemSolvingScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      leadershipScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      adaptabilityScore: Math.min(100, overall + Math.floor(Math.random() * 10) - 5),
      summary: `Ini adalah hasil analisis otomatis (fallback). Kandidat menunjukkan performa rata-rata dengan skor ${overall}/100. Koneksikan Gemini AI untuk analisis yang lebih akurat.`,
    }
  }

  private static getDefaultScores() {
    return {
      overallScore: 0,
      situationScore: 0,
      taskScore: 0,
      actionScore: 0,
      resultScore: 0,
      communicationScore: 0,
      problemSolvingScore: 0,
      leadershipScore: 0,
      adaptabilityScore: 0,
      summary: 'Tidak ada jawaban yang ditemukan untuk dinilai.',
    }
  }

  private static generatePlaceholderFeedback(scores: any) {
    const feedback = []
    
    // We infer fillerWordsLevel/pacingLevel from metrics later, but we can do some basic mock feedback
    if (scores.overallScore < 75) {
      feedback.push({
        title: 'Perkuat Struktur STAR',
        description: 'Pastikan setiap jawaban memiliki Situation, Task, Action, dan Result yang jelas.',
        category: 'structure',
      })
    } else {
      feedback.push({
        title: 'Pertahankan Kualitas',
        description: 'Performa Anda sudah baik. Terus praktik untuk menjaga konsistensi.',
        category: 'content',
      })
    }

    return feedback
  }
}
