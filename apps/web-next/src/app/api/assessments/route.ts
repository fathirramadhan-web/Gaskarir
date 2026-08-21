import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AssessmentService } from '@/services/assessment.service'
import { generateWorkingPrincipleQuestions, generateCognitiveIQQuestions, generatePAPIKostickQuestions } from '@/services/ai.service'
import { paginationSchema, createAssessmentSchema } from '@/lib/schemas'
import type { AssessmentSessionType } from '@/types'

// GET /api/assessments — list user's assessments
type WorkingPrincipleQuestion = {
  text: string
  idealAnswer: string
  explanation: string
  options: Array<{ label: string; value: string; score: number }>
}

type CognitiveQuestion = {
  text: string
  category: string
  options: Array<{ label: string; value: string }>
  correctAnswer: string
  explanation: string
}

type PapiQuestion = {
  pairA: string
  pairB: string
  categoryA: string
  categoryB: string
}

function fallbackWorkingPrincipleQuestions(language: 'id' | 'en', companyName?: string): WorkingPrincipleQuestion[] {
  const company = companyName || (language === 'en' ? 'the target company' : 'perusahaan target')
  const topics = language === 'en'
    ? [
        ['Integrity', `You notice a report for ${company} contains a small but important mistake right before submission. What do you do?`],
        ['Teamwork', `Your teammate at ${company} is struggling with a task that affects the team's deadline. What is your priority?`],
        ['Accountability', `You missed an internal deadline during a busy week at ${company}. What is the best response?`],
        ['Initiative', 'You see a recurring workflow issue that slows the team down. What would you do?'],
        ['Adaptability', 'The team suddenly changes direction after new business input. How do you respond?'],
        ['Communication', 'A stakeholder misunderstands your update and expects a different result. What do you do?'],
        ['Time Management', 'You receive two urgent tasks at the same time. How do you decide what to do first?'],
        ['Conflict Resolution', 'You disagree with a coworker about the best approach. What is your next step?'],
        ['Leadership', 'No one is coordinating a cross-team task that needs to move today. What do you do?'],
        ['Customer Focus', 'A customer reports an issue that is outside your direct responsibility. What is your response?'],
        ['Innovation', 'You have an idea to improve a repeated process, but it is not yet proven. What do you do?'],
        ['Ethics', 'A shortcut would make the result look better but hide an important risk. What should you do?'],
      ]
    : [
        ['Integritas', `Anda menemukan laporan untuk ${company} berisi kesalahan kecil tapi penting tepat sebelum dikirim. Apa yang Anda lakukan?`],
        ['Kerja Tim', `Rekan kerja Anda di ${company} kesulitan menyelesaikan tugas yang memengaruhi deadline tim. Apa prioritas Anda?`],
        ['Akuntabilitas', 'Anda melewatkan deadline internal saat minggu kerja sedang padat. Respons terbaik apa yang Anda ambil?'],
        ['Inisiatif', 'Anda melihat masalah alur kerja yang berulang dan memperlambat tim. Apa yang akan Anda lakukan?'],
        ['Adaptabilitas', 'Tim tiba-tiba mengubah arah setelah ada masukan bisnis baru. Bagaimana Anda merespons?'],
        ['Komunikasi', 'Stakeholder salah memahami update Anda dan mengharapkan hasil yang berbeda. Apa yang Anda lakukan?'],
        ['Manajemen Waktu', 'Anda menerima dua tugas mendesak di waktu bersamaan. Bagaimana menentukan prioritas?'],
        ['Resolusi Konflik', 'Anda berbeda pendapat dengan rekan kerja tentang pendekatan terbaik. Apa langkah berikutnya?'],
        ['Kepemimpinan', 'Tidak ada yang mengoordinasikan tugas lintas tim yang harus bergerak hari ini. Apa yang Anda lakukan?'],
        ['Fokus Pelanggan', 'Pelanggan melaporkan masalah yang bukan tanggung jawab langsung Anda. Apa respons Anda?'],
        ['Inovasi', 'Anda punya ide memperbaiki proses berulang, tapi belum terbukti. Apa yang Anda lakukan?'],
        ['Etika', 'Sebuah jalan pintas bisa membuat hasil terlihat lebih baik tetapi menyembunyikan risiko penting. Apa yang sebaiknya dilakukan?'],
      ]

  return topics.map(([topic, text]) => ({
    text,
    idealAnswer: language === 'en'
      ? `The strongest answer shows ${topic.toLowerCase()}, clear communication, and ownership of the outcome.`
      : `Jawaban terkuat menunjukkan ${topic.toLowerCase()}, komunikasi jelas, dan rasa tanggung jawab terhadap hasil.`,
    explanation: language === 'en'
      ? 'The best option balances responsibility, collaboration, and professional judgment.'
      : 'Pilihan terbaik menyeimbangkan tanggung jawab, kolaborasi, dan penilaian profesional.',
    options: language === 'en'
      ? [
          { label: 'A. Clarify the situation, communicate early, and take responsible action.', value: 'A', score: 100 },
          { label: 'B. Handle it alone without informing anyone unless asked.', value: 'B', score: 50 },
          { label: 'C. Wait until the issue becomes urgent before responding.', value: 'C', score: 25 },
          { label: 'D. Ignore it because it is outside your main task.', value: 'D', score: 0 },
        ]
      : [
          { label: 'A. Mengklarifikasi situasi, berkomunikasi lebih awal, dan mengambil tindakan bertanggung jawab.', value: 'A', score: 100 },
          { label: 'B. Menanganinya sendiri tanpa memberi tahu siapa pun kecuali ditanya.', value: 'B', score: 50 },
          { label: 'C. Menunggu sampai masalah menjadi mendesak sebelum merespons.', value: 'C', score: 25 },
          { label: 'D. Mengabaikannya karena bukan tugas utama Anda.', value: 'D', score: 0 },
        ],
  }))
}

function fallbackCognitiveIQQuestions(language: 'id' | 'en'): CognitiveQuestion[] {
  const categories = ['verbal', 'numerical', 'logical', 'spatial']
  const letters = ['A', 'B', 'C', 'D', 'E']

  return Array.from({ length: 40 }, (_, index) => {
    const category = categories[index % categories.length]
    const n = index + 1
    const correctAnswer = letters[index % letters.length]

    return {
      text: language === 'en'
        ? `Question ${n} (${category}): choose the option that best completes this reasoning pattern.`
        : `Soal ${n} (${category}): pilih opsi yang paling tepat melengkapi pola penalaran ini.`,
      category,
      options: letters.map((letter, optionIndex) => ({
        label: `${letter}. ${language === 'en' ? 'Option' : 'Opsi'} ${optionIndex + 1}`,
        value: letter,
      })),
      correctAnswer,
      explanation: language === 'en'
        ? `The correct answer is ${correctAnswer} based on the pattern in the prompt.`
        : `Jawaban yang benar adalah ${correctAnswer} berdasarkan pola pada soal.`,
    }
  })
}

function fallbackPAPIKostickQuestions(language: 'id' | 'en'): PapiQuestion[] {
  const categories = ['N', 'G', 'A', 'L', 'P', 'I', 'T', 'V', 'X', 'S', 'B', 'O', 'R', 'D', 'C', 'Z', 'E', 'K', 'F', 'W']
  const pairs = language === 'en'
    ? [
        ['I prefer working independently.', 'I prefer working closely with a team.'],
        ['I like moving quickly on tasks.', 'I like checking details before moving on.'],
        ['I enjoy leading a discussion.', 'I enjoy supporting the group quietly.'],
        ['I prefer clear rules and structure.', 'I prefer flexible ways of working.'],
        ['I make decisions quickly.', 'I analyze options carefully before deciding.'],
      ]
    : [
        ['Saya lebih suka bekerja mandiri.', 'Saya lebih suka bekerja erat dengan tim.'],
        ['Saya suka bergerak cepat dalam tugas.', 'Saya suka memeriksa detail sebelum lanjut.'],
        ['Saya senang memimpin diskusi.', 'Saya senang mendukung kelompok dengan tenang.'],
        ['Saya menyukai aturan dan struktur yang jelas.', 'Saya menyukai cara kerja yang fleksibel.'],
        ['Saya cepat mengambil keputusan.', 'Saya menganalisis opsi dengan teliti sebelum memutuskan.'],
      ]

  return Array.from({ length: 90 }, (_, index) => {
    const pair = pairs[index % pairs.length]
    return {
      pairA: pair[0],
      pairB: pair[1],
      categoryA: categories[index % categories.length],
      categoryB: categories[(index + 7) % categories.length],
    }
  })
}

async function safeGenerateWorkingPrincipleQuestions(language: 'id' | 'en', companyName?: string) {
  try {
    return await generateWorkingPrincipleQuestions(language, companyName)
  } catch (error) {
    console.error('[Assessment] Falling back to static working principle questions:', error)
    return fallbackWorkingPrincipleQuestions(language, companyName)
  }
}

async function safeGenerateCognitiveIQQuestions(language: 'id' | 'en') {
  try {
    return await generateCognitiveIQQuestions(language)
  } catch (error) {
    console.error('[Assessment] Falling back to static cognitive IQ questions:', error)
    return fallbackCognitiveIQQuestions(language)
  }
}

async function safeGeneratePAPIKostickQuestions(language: 'id' | 'en') {
  try {
    return await generatePAPIKostickQuestions(language)
  } catch (error) {
    console.error('[Assessment] Falling back to static PAPI Kostick questions:', error)
    return fallbackPAPIKostickQuestions(language)
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { page, limit } = paginationSchema.parse({
      page: request.nextUrl.searchParams.get('page') || undefined,
      limit: request.nextUrl.searchParams.get('limit') || undefined,
    })

    const { data, total } = await AssessmentService.listByUser(user.id, page, limit)
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      data,
      pagination: { page, limit, total, totalPages },
    })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

// POST /api/assessments — create new assessment + generate questions
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { sessionType, language = 'id', companyName } = createAssessmentSchema.parse(body)

    // Create assessment record
    const assessment = await AssessmentService.create(user.id, sessionType as AssessmentSessionType, language, companyName)

    // Generate questions based on session type
    let questions: Array<Record<string, unknown>> = []

    if (sessionType === 'unified') {
      // Unified session: generate all 3 test types sequentially
      // 1. Working Principle (12 questions) — with company context
      const wpQuestions = await safeGenerateWorkingPrincipleQuestions(language, companyName)
      const wpMapped = wpQuestions.map(q => ({
        text: q.text,
        correct_answer: q.idealAnswer,
        explanation: q.explanation,
        category: 'working_principle',
        options: q.options || null,
      }))

      // 2. Cognitive IQ (40 questions)
      const iqQuestions = await safeGenerateCognitiveIQQuestions(language)
      const iqMapped = iqQuestions.map(q => ({
        text: q.text,
        category: 'cognitive_iq',
        question_type: q.category,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))

      // 3. PAPIKostick (90 questions)
      const papiQuestions = await safeGeneratePAPIKostickQuestions(language)
      const papiMapped = papiQuestions.map(q => ({
        text: `${q.pairA} | ${q.pairB}`,
        category: 'papi_kostick',
        pairA: q.pairA,
        pairB: q.pairB,
        categoryA: q.categoryA,
        categoryB: q.categoryB,
      }))

      questions = [...wpMapped, ...iqMapped, ...papiMapped]
    } else if (sessionType === 'working_principle') {
      const wpQuestions = await safeGenerateWorkingPrincipleQuestions(language, companyName)
      questions = wpQuestions.map(q => ({
        text: q.text,
        correct_answer: q.idealAnswer,
        explanation: q.explanation,
        options: q.options || null,
      }))
    } else if (sessionType === 'cognitive_iq') {
      const iqQuestions = await safeGenerateCognitiveIQQuestions(language)
      questions = iqQuestions.map(q => ({
        text: q.text,
        category: q.category,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))
    } else if (sessionType === 'papi_kostick') {
      const papiQuestions = await safeGeneratePAPIKostickQuestions(language)
      questions = papiQuestions.map(q => ({
        text: `${q.pairA} | ${q.pairB}`,
        pairA: q.pairA,
        pairB: q.pairB,
        categoryA: q.categoryA,
        categoryB: q.categoryB,
      }))
    }

    // Save questions to DB
    const savedQuestions = await AssessmentService.insertQuestions(assessment.id, questions)
    const startedAssessment = await AssessmentService.startClock(assessment.id)

    // Strip correct_answer and explanation before sending to client
    const safeQuestions = savedQuestions.map(q => {
      const { correct_answer, explanation, ...safe } = q as Record<string, unknown>
      return safe
    })

    return NextResponse.json({
      data: { ...startedAssessment, questions: safeQuestions },
    })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('[API Error] Create assessment failed:', error)
    return NextResponse.json({ error: 'Gagal bikin soal, coba lagi.' }, { status: 500 })
  }
}
