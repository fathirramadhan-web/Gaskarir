import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { GenerateQuestionsDTO, Database } from '@/types'

type QuestionRow = Database['public']['Tables']['questions']['Row']

export class QuestionService {
  /**
   * Get all questions for an interview (ordered)
   */
  static async getQuestions(interviewId: string): Promise<QuestionRow[]> {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('questions')
      .select('*')
      .eq('interview_id', interviewId)
      .order('question_order', { ascending: true })

    if (error) throw error
    const rows = (data || []) as QuestionRow[]

    // Dedupe: legacy double-generation could insert two rows per order.
    // Keep the EARLIEST row per question_order — that is the question the
    // client already showed/spoke; later rows are dynamic-question duplicates
    // and picking them caused display vs TTS vs example-answer mismatch.
    const byOrder = new Map<number, QuestionRow>()
    for (const row of rows) {
      const prev = byOrder.get(row.question_order)
      if (!prev || (row.created_at ?? '') < (prev.created_at ?? '')) {
        byOrder.set(row.question_order, row)
      }
    }
    return [...byOrder.values()].sort(
      (a, b) => a.question_order - b.question_order
    )
  }

  /**
   * Generate interview questions using Gemini AI.
   *
   * Uses the admin client because questions are written by the system,
   * not the user — RLS blocks regular user inserts on questions.
   *
   * Falls back to placeholder questions if AI fails or GEMINI_API_KEY is missing.
   */
  static async generateQuestions(
    interviewId: string,
    dto: GenerateQuestionsDTO
  ): Promise<QuestionRow[]> {
    const supabase = createAdminClient()

    // Try full AI generation first — unique every interview even for same job
    try {
      const { generateInterviewQuestions } = await import('@/services/ai.service')
      const aiQs = await generateInterviewQuestions({
        jobTitle: dto.jobTitle,
        industry: dto.industry,
        jobDescription: dto.jobDescription,
        resumeText: dto.resumeText,
        interviewType: dto.interviewType,
        interviewStyle: dto.interviewStyle,
        language: dto.language as 'id' | 'en' | undefined,
        seniorityLevel: 'junior',
        questionCount: dto.questionCount,
      })
      if (aiQs && aiQs.length > 0) {
        const insertData = aiQs.map((q, i) => ({
          interview_id: interviewId,
          question_order: i + 1,
          question_text: q.text,
          question_type: q.type,
        }))
        const { data, error } = await (supabase as unknown as { from: (t: string) => { insert: (d: unknown) => { select: () => Promise<{ data: unknown; error: unknown }> } } }).from('questions').insert(insertData).select()
        if (!error && data) return data as QuestionRow[]
        console.warn('[QuestionService] AI insert failed, fallback to opening only')
      }
    } catch (e) { console.warn('[QuestionService] AI generate failed, fallback:', e instanceof Error ? e.message : e) }

    const questions = [
      this.pickOpeningQuestion(interviewId, dto)
    ]

    const insertData = questions.map((q, index) => ({
      interview_id: interviewId,
      question_order: index + 1,
      question_text: q.text,
      question_type: q.type,
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('questions')
      .insert(insertData)
      .select()

    if (error) throw error
    return (data || []) as QuestionRow[]
  }

  /**
   * Add a dynamically generated question to the interview
   */
  static async addDynamicQuestion(
    interviewId: string,
    order: number,
    text: string,
    type: string
  ): Promise<QuestionRow> {
    const supabase = createAdminClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('questions')
      .insert({
        interview_id: interviewId,
        question_order: order,
        question_text: text,
        question_type: type,
      })
      .select()
      .single()

    if (error) throw error
    return data as QuestionRow
  }

  /**
   * Placeholder questions — fallback when AI is not available
   */
  private static getPlaceholderQuestions(
    dto: GenerateQuestionsDTO
  ): { text: string; type: string }[] {
    const behavioralQuestions = [
      {
        text: 'Coba ceritakan tentang diri Anda?',
        type: 'behavioral',
      },
      {
        text: `Apa yang Anda ketahui tentang posisi ${dto.jobTitle} dan perusahaan ini?`,
        type: 'behavioral',
      },
      {
        text: 'Kenapa perusahaan ini harus menerima Anda dibanding kandidat lain?',
        type: 'behavioral',
      },
      {
        text: 'Ceritakan pengalaman Anda saat harus menyelesaikan masalah di bawah tekanan. Langkah apa yang Anda ambil dan apa hasilnya?',
        type: 'behavioral',
      },
      {
        text: 'Berikan contoh saat Anda harus bekerja dengan tim yang memiliki pandangan berbeda. Bagaimana Anda menanganinya?',
        type: 'behavioral',
      },
      {
        text: 'Ceritakan tentang proyek paling menantang yang pernah Anda kerjakan. Apa yang membuatnya menantang dan bagaimana Anda mengatasinya?',
        type: 'behavioral',
      },
      {
        text: 'Pernahkah Anda mengambil inisiatif yang tidak diminta atasan? Apa yang mendorong Anda dan bagaimana hasilnya?',
        type: 'behavioral',
      },
      {
        text: 'Bagaimana Anda menangani feedback negatif dari atasan atau rekan kerja? Berikan contoh spesifik.',
        type: 'behavioral',
      },
      {
        text: 'Ceritakan pengalaman ketika Anda harus mempelajari keterampilan baru dengan cepat. Bagaimana proses belajar Anda?',
        type: 'situational',
      },
      {
        text: 'Bagaimana Anda memprioritaskan pekerjaan ketika memiliki banyak deadline yang bersamaan?',
        type: 'situational',
      },
      {
        text: 'Pernahkah Anda mengalami kegagalan di tempat kerja? Apa pelajaran yang Anda ambil?',
        type: 'behavioral',
      },
      {
        text: `Mengapa Anda tertarik dengan posisi ${dto.jobTitle} di industri ${dto.industry}?`,
        type: 'behavioral',
      },
      {
        text: 'Di mana Anda melihat diri Anda dalam 5 tahun ke depan dan bagaimana posisi ini membantu Anda mencapai tujuan tersebut?',
        type: 'behavioral',
      },
    ]

    return behavioralQuestions.slice(0, dto.questionCount)
  }

  private static pickOpeningQuestion(
    interviewId: string,
    dto: GenerateQuestionsDTO
  ): { text: string; type: string } {
    const isEn = dto.language === 'en'
    const role = dto.jobTitle || (isEn ? 'this role' : 'ini')
    const openings = isEn
      ? [
          `To start, which part of your background is most relevant to ${role}?`,
          `Could you walk me through the experience you would most like to highlight for ${role}?`,
          `What should I know first about your skills or experience for ${role}?`,
          `Tell me about the work, project, or learning experience that best represents you for ${role}.`,
          `How would you summarize your journey so far, especially in relation to ${role}?`,
        ]
      : [
          `Untuk membuka sesi ini, bagian mana dari latar belakang Anda yang paling relevan dengan posisi ${role}?`,
          `Ceritakan pengalaman yang paling ingin Anda tonjolkan untuk posisi ${role}.`,
          `Hal apa yang pertama kali perlu saya tahu tentang skill atau pengalaman Anda untuk posisi ${role}?`,
          `Ceritakan pekerjaan, proyek, atau pengalaman belajar yang paling mewakili diri Anda untuk posisi ${role}.`,
          `Bagaimana Anda merangkum perjalanan Anda sejauh ini, terutama terkait posisi ${role}?`,
        ]

    return {
      text: openings[this.hash(`${interviewId}:${role}`) % openings.length],
      type: 'behavioral',
    }
  }

  private static hash(value: string) {
    let hash = 0
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash * 31 + value.charCodeAt(i)) >>> 0
    }
    return hash
  }
}
