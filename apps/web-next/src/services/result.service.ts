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
type InterviewLanguage = 'id' | 'en'

type QuestionAnswerPair = {
  question: QuestionRow
  answer?: AnswerRow
}

type InterviewScores = {
  overallScore: number
  situationScore: number
  taskScore: number
  actionScore: number
  resultScore: number
  communicationScore: number
  problemSolvingScore: number
  leadershipScore: number
  adaptabilityScore: number
  skillRadar?: unknown
  summary?: string
  feedback?: Array<{
    title?: string
    description?: string
    desc?: string
    category?: string
  }>
  questionReviews?: Array<{
    questionText?: string
    userAnswerSummary?: string
    exampleAnswer?: string
  }>
}

const SCORE_KEYS = [
  'overallScore',
  'situationScore',
  'taskScore',
  'actionScore',
  'resultScore',
  'communicationScore',
  'problemSolvingScore',
  'leadershipScore',
  'adaptabilityScore',
] as const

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
    } catch {
      // Ignored: expected to throw if not found
    }

    // Get necessary data
    const interview = await InterviewService.getInterview(interviewId)
    const questions = await QuestionService.getQuestions(interviewId)
    const answers = await AnswerService.getAnswers(interviewId)
    const language = this.normalizeLanguage(interview.language)
    const questionAnswerPairs = this.createQuestionAnswerPairs(questions, answers)

    let scores: InterviewScores

    // Try AI analysis first
    if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
      try {
        console.log(`[AI] Analyzing answers for interview ${interviewId}`)
        scores = await analyzeInterviewAnswers({
          jobTitle: interview.job_title,
          industry: interview.industry,
          seniorityLevel: interview.seniority_level,
          questions: questionAnswerPairs.map(({ question }) => ({
            text: question.question_text,
            type: question.question_type,
          })),
          answers: questionAnswerPairs.map(({ answer }) => ({
            transcript: answer?.transcript || '',
            durationSeconds: answer?.duration_seconds ?? 0,
            fillerWordCount: answer?.filler_word_count ?? 0,
            wordsPerMinute: answer?.words_per_minute ?? null,
          })),
          language,
        })
      } catch (err) {
        console.warn('[AI] Failed to analyze answers, using fallback scoring:', err)
        scores = this.calculatePlaceholderScores(questionAnswerPairs, language)
      }
    } else {
      console.log('[AI] GEMINI_API_KEY not set, using fallback scoring')
      scores = this.calculatePlaceholderScores(questionAnswerPairs, language)
    }

    scores = this.normalizeScores(scores, questionAnswerPairs, language)

    // Determine heuristic levels based on answer metrics (even for AI)
    const totalAnswers = answers.length || 1
    const totalFillers = answers.reduce((sum, a) => sum + (a.filler_word_count || 0), 0)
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
        overall_score: scores.overallScore,
        situation_score: scores.situationScore,
        task_score: scores.taskScore,
        action_score: scores.actionScore,
        result_score: scores.resultScore,
        communication_score: scores.communicationScore,
        problem_solving_score: scores.problemSolvingScore,
        leadership_score: scores.leadershipScore,
        adaptability_score: scores.adaptabilityScore,
        filler_words_level: fillerWordsLevel,
        pacing_level: pacingLevel,
        skill_radar: scores.skillRadar || {
          komunikasi: scores.communicationScore,
          'problem-solving': scores.problemSolvingScore,
          leadership: scores.leadershipScore,
          adaptasi: scores.adaptabilityScore,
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
          feedbackItems.map((item, index: number) => ({
            result_id: typedResult.id,
            priority: index + 1,
            title: item.title,
            description: item.description,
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
          scores.questionReviews.map((review) => ({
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
  private static calculatePlaceholderScores(
    questionAnswerPairs: QuestionAnswerPair[],
    language: InterviewLanguage
  ): InterviewScores {
    const answeredPairs = questionAnswerPairs.filter(({ answer }) =>
      this.isSubstantiveAnswer(answer?.transcript)
    )

    if (answeredPairs.length === 0) {
      return this.getDefaultScores(language)
    }

    const perAnswerScores = answeredPairs.map(({ answer }) => {
      const transcript = answer?.transcript || ''
      const wordCount = this.countWords(transcript)
      const sentenceCount = transcript.split(/[.!?]+/).filter(Boolean).length
      const fillerPenalty = Math.min((answer?.filler_word_count || 0) * 2, 18)
      const lengthScore = Math.min(35, wordCount * 1.4)
      const structureScore = this.scoreStarStructure(transcript)
      const clarityScore = Math.min(20, sentenceCount * 4)
      return this.clampScore(18 + lengthScore + structureScore + clarityScore - fillerPenalty)
    })

    const average = Math.round(
      perAnswerScores.reduce((sum, score) => sum + score, 0) / perAnswerScores.length
    )
    const coverageRatio = answeredPairs.length / Math.max(questionAnswerPairs.length, 1)
    const coveragePenalty = Math.round((1 - coverageRatio) * 25)
    const overall = this.clampScore(average - coveragePenalty)

    const situationScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'situation') - 10)
    const taskScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'task') - 10)
    const actionScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'action') - 10)
    const resultScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'result') - 10)
    const communicationScore = this.clampScore(overall + this.averageCommunicationSignal(answeredPairs) - 8)
    const problemSolvingScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'problem') - 8)
    const leadershipScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'leadership') - 8)
    const adaptabilityScore = this.clampScore(overall + this.averageSignal(answeredPairs, 'adaptability') - 8)

    return {
      overallScore: overall,
      situationScore,
      taskScore,
      actionScore,
      resultScore,
      communicationScore,
      problemSolvingScore,
      leadershipScore,
      adaptabilityScore,
      summary: language === 'en'
        ? `This automatic evaluation is based on answer completeness, STAR structure, and delivery signals. The candidate scored ${overall}/100. Connect an AI provider for deeper qualitative analysis.`
        : `Hasil otomatis ini dinilai dari kelengkapan jawaban, struktur STAR, dan sinyal penyampaian. Kandidat mendapatkan skor ${overall}/100. Hubungkan AI provider untuk analisis kualitatif yang lebih mendalam.`,
      questionReviews: this.generateQuestionReviews(questionAnswerPairs, language),
    }
  }

  private static getDefaultScores(language: InterviewLanguage): InterviewScores {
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
      summary: language === 'en'
        ? 'No substantive answers were found to evaluate.'
        : 'Tidak ada jawaban substantif yang ditemukan untuk dinilai.',
    }
  }

  private static generatePlaceholderFeedback(
    scores: Pick<InterviewScores, 'overallScore' | 'situationScore' | 'actionScore' | 'resultScore' | 'communicationScore'>,
    language: InterviewLanguage = 'id'
  ) {
    const feedback = []

    if (scores.overallScore === 0) {
      feedback.push(language === 'en'
        ? {
            title: 'Answer the questions fully',
            description: 'Provide a clear answer for each question before ending the interview so the system has enough evidence to evaluate you.',
            category: 'content',
          }
        : {
            title: 'Jawab Pertanyaan Secara Lengkap',
            description: 'Berikan jawaban yang jelas untuk setiap pertanyaan sebelum mengakhiri wawancara agar sistem punya bukti yang cukup untuk menilai.',
            category: 'content',
          })
    } else if (scores.overallScore < 75) {
      feedback.push({
        title: language === 'en' ? 'Strengthen Your STAR Structure' : 'Perkuat Struktur STAR',
        description: language === 'en'
          ? 'Make each answer include a clear situation, responsibility, concrete action, and measurable result.'
          : 'Pastikan setiap jawaban memiliki Situation, Task, Action, dan Result yang jelas.',
        category: 'structure',
      })
    } else {
      feedback.push({
        title: language === 'en' ? 'Maintain Your Quality' : 'Pertahankan Kualitas',
        description: language === 'en'
          ? 'Your performance is solid. Keep practicing to make your structure and examples more consistent.'
          : 'Performa Anda sudah baik. Terus praktik untuk menjaga konsistensi.',
        category: 'content',
      })
    }

    if (scores.communicationScore < 70 && scores.overallScore > 0) {
      feedback.push({
        title: language === 'en' ? 'Improve Delivery Clarity' : 'Perjelas Cara Penyampaian',
        description: language === 'en'
          ? 'Use shorter sentences and pause between key points so the interviewer can follow your story.'
          : 'Gunakan kalimat yang lebih ringkas dan beri jeda antar poin penting agar alur jawaban lebih mudah diikuti.',
        category: 'communication',
      })
    }

    if ((scores.actionScore < 70 || scores.resultScore < 70) && scores.overallScore > 0) {
      feedback.push({
        title: language === 'en' ? 'Add Concrete Evidence' : 'Tambahkan Bukti Konkret',
        description: language === 'en'
          ? 'Mention specific actions, tools, decisions, or outcomes instead of only describing the situation generally.'
          : 'Sebutkan tindakan, alat, keputusan, atau hasil yang spesifik, bukan hanya menggambarkan situasi secara umum.',
        category: 'content',
      })
    }

    return feedback
  }

  private static normalizeScores(
    scores: Partial<InterviewScores>,
    questionAnswerPairs: QuestionAnswerPair[],
    language: InterviewLanguage
  ): InterviewScores {
    const fallback = this.calculatePlaceholderScores(questionAnswerPairs, language)
    const evidenceCap = this.getEvidenceScoreCap(questionAnswerPairs)
    const normalized = {} as InterviewScores

    for (const key of SCORE_KEYS) {
      normalized[key] = Math.min(
        this.clampScore(scores[key] ?? fallback[key]),
        evidenceCap
      )
    }

    normalized.skillRadar = this.normalizeSkillRadar(scores.skillRadar, normalized)
    normalized.summary = this.normalizeSummary(scores.summary, fallback.summary, evidenceCap, language)
    normalized.feedback = this.normalizeFeedback(scores.feedback, normalized, language)
    normalized.questionReviews = this.normalizeQuestionReviews(
      scores.questionReviews,
      questionAnswerPairs,
      language
    )

    return normalized
  }

  private static normalizeSkillRadar(
    skillRadar: unknown,
    scores: Pick<InterviewScores, 'communicationScore' | 'problemSolvingScore' | 'leadershipScore' | 'adaptabilityScore'>
  ) {
    if (skillRadar && typeof skillRadar === 'object' && !Array.isArray(skillRadar)) {
      return skillRadar
    }

    return {
      komunikasi: scores.communicationScore,
      'problem-solving': scores.problemSolvingScore,
      leadership: scores.leadershipScore,
      adaptasi: scores.adaptabilityScore,
    }
  }

  private static normalizeSummary(
    summary: unknown,
    fallbackSummary: string | undefined,
    evidenceCap: number,
    language: InterviewLanguage
  ) {
    const normalizedSummary = typeof summary === 'string' && summary.trim()
      ? summary.trim()
      : fallbackSummary

    if (evidenceCap >= 60) return normalizedSummary

    const capNote = language === 'en'
      ? 'Score confidence is limited because the interview had too few substantive answers.'
      : 'Kepercayaan skor dibatasi karena sesi memiliki terlalu sedikit jawaban substantif.'

    return normalizedSummary ? `${normalizedSummary} ${capNote}` : capNote
  }

  private static normalizeFeedback(
    feedback: InterviewScores['feedback'],
    scores: InterviewScores,
    language: InterviewLanguage
  ) {
    const validFeedback = (feedback || [])
      .map((item) => ({
        title: typeof item.title === 'string' ? item.title.trim() : '',
        description: typeof item.description === 'string'
          ? item.description.trim()
          : typeof item.desc === 'string'
            ? item.desc.trim()
            : '',
        category: typeof item.category === 'string' ? item.category.trim() : 'content',
      }))
      .filter((item) => item.title && item.description)

    return validFeedback.length > 0
      ? validFeedback
      : this.generatePlaceholderFeedback(scores, language)
  }

  private static normalizeQuestionReviews(
    questionReviews: InterviewScores['questionReviews'],
    questionAnswerPairs: QuestionAnswerPair[],
    language: InterviewLanguage
  ) {
    const fallbackReviews = this.generateQuestionReviews(questionAnswerPairs, language)

    return questionAnswerPairs.map(({ question }, index) => {
      const review = questionReviews?.[index]
      const fallback = fallbackReviews[index]
      return {
        questionText: this.cleanText(review?.questionText) || question.question_text,
        userAnswerSummary: this.cleanText(review?.userAnswerSummary) || fallback.userAnswerSummary,
        exampleAnswer: this.cleanText(review?.exampleAnswer) || fallback.exampleAnswer,
      }
    })
  }

  private static generateQuestionReviews(
    questionAnswerPairs: QuestionAnswerPair[],
    language: InterviewLanguage
  ) {
    return questionAnswerPairs.map(({ question, answer }) => {
      const transcript = answer?.transcript?.trim() || ''
      const hasAnswer = this.isSubstantiveAnswer(transcript)

      return {
        questionText: question.question_text,
        userAnswerSummary: hasAnswer
          ? this.summarizeAnswer(transcript, language)
          : language === 'en'
            ? 'No substantive answer was recorded for this question.'
            : 'Tidak ada jawaban substantif yang terekam untuk pertanyaan ini.',
        exampleAnswer: language === 'en'
          ? 'I would answer by briefly explaining the context, my responsibility, the specific actions I took, and the measurable outcome. I would keep the example relevant to the role and close with what I learned or how the result helped the team.'
          : 'Saya akan menjawab dengan menjelaskan konteks singkat, tanggung jawab saya, tindakan spesifik yang saya ambil, dan hasil yang terukur. Saya akan menjaga contoh tetap relevan dengan posisi yang dilamar, lalu menutup dengan pelajaran atau dampak bagi tim.',
      }
    })
  }

  private static createQuestionAnswerPairs(
    questions: QuestionRow[],
    answers: AnswerRow[]
  ): QuestionAnswerPair[] {
    const answerByQuestionId = new Map(
      answers.map((answer) => [answer.question_id, answer])
    )

    if (questions.length === 0) {
      return answers.map((answer, index) => ({
        question: {
          id: answer.question_id,
          interview_id: answer.interview_id,
          question_order: index + 1,
          question_text: `Pertanyaan ${index + 1}`,
          question_type: 'behavioral',
          created_at: answer.created_at,
        } as QuestionRow,
        answer,
      }))
    }

    return questions.map((question) => ({
      question,
      answer: answerByQuestionId.get(question.id),
    }))
  }

  private static getEvidenceScoreCap(questionAnswerPairs: QuestionAnswerPair[]) {
    const totalQuestions = Math.max(questionAnswerPairs.length, 1)
    const answeredPairs = questionAnswerPairs.filter(({ answer }) =>
      this.isSubstantiveAnswer(answer?.transcript)
    )

    if (answeredPairs.length === 0) return 0

    const coverageRatio = answeredPairs.length / totalQuestions
    const averageWords = answeredPairs.reduce(
      (sum, { answer }) => sum + this.countWords(answer?.transcript || ''),
      0
    ) / answeredPairs.length

    if (coverageRatio < 0.4) return 55
    if (averageWords < 8) return 35
    if (averageWords < 18) return 55
    if (averageWords < 35) return 72
    return 100
  }

  private static averageSignal(
    questionAnswerPairs: QuestionAnswerPair[],
    signal: 'situation' | 'task' | 'action' | 'result' | 'problem' | 'leadership' | 'adaptability'
  ) {
    if (questionAnswerPairs.length === 0) return 0
    const total = questionAnswerPairs.reduce(
      (sum, { answer }) => sum + this.scoreSignal(answer?.transcript || '', signal),
      0
    )
    return Math.round(total / questionAnswerPairs.length)
  }

  private static averageCommunicationSignal(questionAnswerPairs: QuestionAnswerPair[]) {
    if (questionAnswerPairs.length === 0) return 0
    const total = questionAnswerPairs.reduce((sum, { answer }) => {
      const transcript = answer?.transcript || ''
      const wordCount = this.countWords(transcript)
      const sentenceCount = transcript.split(/[.!?]+/).filter(Boolean).length
      return sum + Math.min(18, Math.round(wordCount / 8) + sentenceCount * 2)
    }, 0)
    return Math.round(total / questionAnswerPairs.length)
  }

  private static scoreStarStructure(transcript: string) {
    return this.scoreSignal(transcript, 'situation')
      + this.scoreSignal(transcript, 'task')
      + this.scoreSignal(transcript, 'action')
      + this.scoreSignal(transcript, 'result')
  }

  private static scoreSignal(
    transcript: string,
    signal: 'situation' | 'task' | 'action' | 'result' | 'problem' | 'leadership' | 'adaptability'
  ) {
    const text = transcript.toLowerCase()
    const patterns: Record<typeof signal, RegExp> = {
      situation: /\b(saat|ketika|waktu|pernah|situasi|kondisi|di project|di proyek|in a|when|while|situation|context)\b/i,
      task: /\b(tugas|tanggung jawab|target|peran|diminta|bertugas|responsible|responsibility|goal|target|task)\b/i,
      action: /\b(saya melakukan|saya mengambil|saya membuat|saya mencoba|langkah|aksi|koordinasi|menganalisis|menghubungi|i did|i took|i created|i coordinated|action)\b/i,
      result: /\b(hasil|dampak|akhirnya|berhasil|meningkat|menurun|selesai|lebih baik|result|impact|improved|reduced|completed|achieved)\b/i,
      problem: /\b(masalah|tantangan|kendala|solusi|analisis|prioritas|problem|challenge|solution|analyze|prioritize)\b/i,
      leadership: /\b(memimpin|inisiatif|mengarah|membimbing|koordinasi tim|lead|led|initiative|guided|mentored)\b/i,
      adaptability: /\b(belajar|menyesuaikan|adaptasi|fleksibel|feedback|perubahan|learned|adapted|adjusted|flexible|change)\b/i,
    }

    return patterns[signal].test(text) ? 12 : 0
  }

  private static isSubstantiveAnswer(transcript?: string | null) {
    if (!transcript) return false
    const trimmed = transcript.trim()
    if (!trimmed) return false
    if (/^(tidak tahu|nggak tahu|ga tahu|gak tahu|skip|lewati|belum ada|no answer|i don't know|i do not know)$/i.test(trimmed)) {
      return false
    }
    return this.countWords(trimmed) >= 4
  }

  private static summarizeAnswer(transcript: string, language: InterviewLanguage) {
    const words = transcript.trim().split(/\s+/).slice(0, 32).join(' ')
    const suffix = this.countWords(transcript) > 32 ? '...' : ''
    return language === 'en'
      ? `Your answer covered: ${words}${suffix}`
      : `Jawaban Anda membahas: ${words}${suffix}`
  }

  private static countWords(text: string) {
    return text.trim().split(/\s+/).filter(Boolean).length
  }

  private static clampScore(score: unknown) {
    const number = Number(score)
    if (!Number.isFinite(number)) return 0
    return Math.min(100, Math.max(0, Math.round(number)))
  }

  private static cleanText(text: unknown) {
    return typeof text === 'string' ? text.trim() : ''
  }

  private static normalizeLanguage(language: unknown): InterviewLanguage {
    return language === 'en' ? 'en' : 'id'
  }
}
