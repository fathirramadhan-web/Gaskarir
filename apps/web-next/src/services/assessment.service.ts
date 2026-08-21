import { createClient } from '@supabase/supabase-js'
import type { AssessmentSessionType } from '@/types'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export const AssessmentService = {
  // ─── List assessments for a user ──────────────────────────
  async listByUser(userId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit

    const { data, error, count } = await supabase
      .from('assessments')
      .select('id, user_id, session_type, language, status, total_score, percentage, iq_score, iq_category, duration_seconds, company_name, current_section, started_at, completed_at, created_at', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return { data: data || [], total: count || 0 }
  },

  // ─── Get assessment with questions (safe — no correct answers) ──
  async getById(assessmentId: string) {
    const { data: assessment, error: aErr } = await supabase
      .from('assessments')
      .select('id, user_id, session_type, language, status, total_score, percentage, iq_score, iq_category, papi_categories, papi_dimensions, duration_seconds, max_score, company_name, current_section, started_at, completed_at, created_at')
      .eq('id', assessmentId)
      .single()

    if (aErr) throw aErr

    const { data: questions, error: qErr } = await supabase
      .from('assessment_questions')
      .select('id, assessment_id, question_order, question_text, question_type, options, category, pair_a, pair_b, papi_category_a, papi_category_b')
      .eq('assessment_id', assessmentId)
      .order('question_order', { ascending: true })

    if (qErr) throw qErr

    const { data: answers, error: ansErr } = await supabase
      .from('assessment_answers')
      .select('id, assessment_id, question_id, user_answer, selected_pair, score, is_correct, duration_seconds, created_at')
      .eq('assessment_id', assessmentId)

    if (ansErr) throw ansErr

    return { ...assessment, questions: questions || [], answers: answers || [] }
  },

  // ─── Get assessment with correct answers (for review/scoring) ──
  async getByIdWithAnswers(assessmentId: string) {
    const { data: assessment, error: aErr } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessmentId)
      .single()

    if (aErr) throw aErr

    const { data: questions, error: qErr } = await supabase
      .from('assessment_questions')
      .select('*')
      .eq('assessment_id', assessmentId)
      .order('question_order', { ascending: true })

    if (qErr) throw qErr

    const { data: answers, error: ansErr } = await supabase
      .from('assessment_answers')
      .select('*')
      .eq('assessment_id', assessmentId)

    if (ansErr) throw ansErr

    return { ...assessment, questions: questions || [], answers: answers || [] }
  },

  // ─── Create assessment ────────────────────────────────────
  async create(userId: string, sessionType: AssessmentSessionType, language: 'id' | 'en', companyName?: string) {
    const maxScoreMap: Record<string, number> = {
      working_principle: 1200,
      cognitive_iq: 40,
      papi_kostick: 0,
      unified: 0, // Composite — scores tracked per section
    }

    const { data, error } = await supabase
      .from('assessments')
      .insert({
        user_id: userId,
        session_type: sessionType,
        language,
        status: 'in_progress',
        max_score: maxScoreMap[sessionType],
        company_name: companyName || null,
        current_section: sessionType === 'unified' ? 'working_principle' : sessionType,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // ─── Insert questions ─────────────────────────────────────
  async insertQuestions(assessmentId: string, questions: Array<Record<string, unknown>>) {
    const rows = questions.map((q, i) => ({
      assessment_id: assessmentId,
      question_order: i + 1,
      question_text: (q.text as string) || (q.question_text as string) || '',
      question_type: (q.category as string) || (q.question_type as string) || null,
      options: q.options || null,
      correct_answer: (q.correctAnswer as string) || (q.correct_answer as string) || null,
      explanation: (q.explanation as string) || null,
      category: (q.category as string) || null,
      pair_a: (q.pairA as string) || (q.pair_a as string) || null,
      pair_b: (q.pairB as string) || (q.pair_b as string) || null,
      papi_category_a: (q.categoryA as string) || (q.papi_category_a as string) || null,
      papi_category_b: (q.categoryB as string) || (q.papi_category_b as string) || null,
    }))

    const { data, error } = await supabase
      .from('assessment_questions')
      .insert(rows)
      .select()

    if (error) throw error
    return data
  },

  async startClock(assessmentId: string) {
    const { data, error } = await supabase
      .from('assessments')
      .update({
        started_at: new Date().toISOString(),
        status: 'in_progress',
        completed_at: null,
        duration_seconds: null,
      })
      .eq('id', assessmentId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async updateSection(assessmentId: string, section: string, startedAt = new Date().toISOString()) {
    const { data, error } = await supabase
      .from('assessments')
      .update({
        current_section: section,
        started_at: startedAt,
      })
      .eq('id', assessmentId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // ─── Submit answer ────────────────────────────────────────
  async submitAnswer(assessmentId: string, questionId: string, answer: {
    userAnswer?: string
    selectedPair?: 'a' | 'b'
    score?: number
    isCorrect?: boolean
    durationSeconds?: number
  }) {
    const { data, error } = await supabase
      .from('assessment_answers')
      .insert({
        assessment_id: assessmentId,
        question_id: questionId,
        user_answer: answer.userAnswer || null,
        selected_pair: answer.selectedPair || null,
        score: answer.score ?? null,
        is_correct: answer.isCorrect ?? null,
        duration_seconds: answer.durationSeconds || null,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // ─── Complete assessment & compute scores ─────────────────
  async complete(assessmentId: string, results: {
    totalScore?: number
    percentage?: number
    iqScore?: number
    iqCategory?: string
    papiCategories?: Record<string, number>
    papiDimensions?: Record<string, unknown>
    durationSeconds: number
  }) {
    const { data, error } = await supabase
      .from('assessments')
      .update({
        status: 'completed',
        total_score: results.totalScore ?? null,
        percentage: results.percentage ?? null,
        iq_score: results.iqScore ?? null,
        iq_category: results.iqCategory ?? null,
        papi_categories: results.papiCategories ? JSON.parse(JSON.stringify(results.papiCategories)) : null,
        papi_dimensions: results.papiDimensions ? JSON.parse(JSON.stringify(results.papiDimensions)) : null,
        duration_seconds: results.durationSeconds,
        completed_at: new Date().toISOString(),
      })
      .eq('id', assessmentId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // ─── Get review data (questions + answers + correct) ──────
  async getReview(assessmentId: string) {
    const { data: questions, error: qErr } = await supabase
      .from('assessment_questions')
      .select('*')
      .eq('assessment_id', assessmentId)
      .order('question_order', { ascending: true })

    if (qErr) throw qErr

    const { data: answers, error: aErr } = await supabase
      .from('assessment_answers')
      .select('*')
      .eq('assessment_id', assessmentId)

    if (aErr) throw aErr

    // Map answers to questions
    const answerMap = new Map((answers || []).map(a => [a.question_id, a]))
    
    return (questions || []).map(q => ({
      ...q,
      answer: answerMap.get(q.id) || null,
    }))
  },

  // ─── IQ Scoring Logic ────────────────────────────────────
  calculateIQ(correctCount: number, totalQuestions: number = 40): { iq: number; category: string } {
    // Mapping from correct answers to IQ equivalent (simplified Cattell scale)
    const ratio = correctCount / totalQuestions
    let iq: number

    if (ratio >= 0.975) iq = 145
    else if (ratio >= 0.95) iq = 140
    else if (ratio >= 0.90) iq = 135
    else if (ratio >= 0.85) iq = 130
    else if (ratio >= 0.80) iq = 125
    else if (ratio >= 0.75) iq = 120
    else if (ratio >= 0.70) iq = 115
    else if (ratio >= 0.625) iq = 110
    else if (ratio >= 0.55) iq = 105
    else if (ratio >= 0.475) iq = 100
    else if (ratio >= 0.40) iq = 95
    else if (ratio >= 0.325) iq = 90
    else if (ratio >= 0.25) iq = 85
    else if (ratio >= 0.175) iq = 80
    else if (ratio >= 0.10) iq = 75
    else iq = 70

    // Category
    let category: string
    if (iq >= 140) category = 'Genius'
    else if (iq >= 128) category = 'Very Superior'
    else if (iq >= 120) category = 'Superior'
    else if (iq >= 110) category = 'Above Average'
    else if (iq >= 90) category = 'Average'
    else if (iq >= 80) category = 'Below Average'
    else if (iq >= 70) category = 'Low'
    else category = 'Intellectually Deficient'

    return { iq, category }
  },

  // ─── PAPI Scoring Logic ──────────────────────────────────
  calculatePAPI(answers: Array<{ papi_category_a: string; papi_category_b: string; selected_pair: string }>) {
    const scores: Record<string, number> = {}
    const allCategories = ['N', 'G', 'A', 'L', 'P', 'I', 'T', 'V', 'X', 'S', 'B', 'O', 'R', 'D', 'C', 'Z', 'E', 'K', 'F', 'W']
    allCategories.forEach(c => { scores[c] = 0 })

    for (const ans of answers) {
      const selectedCategory = ans.selected_pair === 'a' ? ans.papi_category_a : ans.papi_category_b
      if (selectedCategory && scores[selectedCategory] !== undefined) {
        scores[selectedCategory]++
      }
    }

    return scores
  },
}
