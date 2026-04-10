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
    return (data || []) as QuestionRow[]
  }

  /**
   * Generate interview questions using AI.
   *
   * Uses the admin client because questions are written by the system,
   * not the user — RLS blocks regular user inserts on questions.
   *
   * TODO: Replace placeholder questions with actual AI-generated content
   * when an AI provider is integrated.
   */
  static async generateQuestions(
    interviewId: string,
    dto: GenerateQuestionsDTO
  ): Promise<QuestionRow[]> {
    const supabase = createAdminClient()

    const questions = this.getPlaceholderQuestions(dto)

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
   * Placeholder questions until AI integration is complete
   */
  private static getPlaceholderQuestions(
    dto: GenerateQuestionsDTO
  ): { text: string; type: string }[] {
    const behavioralQuestions = [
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
}
