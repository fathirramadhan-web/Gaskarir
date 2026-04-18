import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { generateInterviewQuestions } from './ai.service'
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

    let questions: { text: string; type: string }[]

    // Try AI-generated questions first
    if (process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY) {
      try {
        questions = await generateInterviewQuestions({
          jobTitle: dto.jobTitle,
          industry: dto.industry,
          seniorityLevel: dto.interviewType === 'technical' ? 'mid' : 'junior',
          jobDescription: dto.jobDescription,
          resumeText: dto.resumeText,
          questionCount: dto.questionCount,
          interviewType: dto.interviewType,
          language: (dto as any).language,
        })
        console.log(`[AI] Generated ${questions.length} questions for ${dto.jobTitle}`)
      } catch (err) {
        console.warn('[AI] Failed to generate questions, using fallback:', err)
        questions = this.getPlaceholderQuestions(dto)
      }
    } else {
      console.log('[AI] GEMINI_API_KEY not set, using placeholder questions')
      questions = this.getPlaceholderQuestions(dto)
    }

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
}
