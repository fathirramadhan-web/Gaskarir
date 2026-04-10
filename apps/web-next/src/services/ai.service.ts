import { GoogleGenAI, Type } from '@google/genai'

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null
const MODEL = 'gemini-2.0-flash'

// ─── Types ────────────────────────────────────────────────

interface GeneratedQuestion {
  text: string
  type: 'behavioral' | 'situational' | 'technical'
}

interface AnswerAnalysis {
  overallScore: number
  situationScore: number
  taskScore: number
  actionScore: number
  resultScore: number
  communicationScore: number
  problemSolvingScore: number
  leadershipScore: number
  adaptabilityScore: number
  summary: string
  feedback: Array<{
    title: string
    description: string
    category: string
  }>
}

// ─── Question Generation ──────────────────────────────────

export async function generateInterviewQuestions(opts: {
  jobTitle: string
  industry: string
  seniorityLevel: string
  jobDescription?: string
  resumeText?: string
  questionCount: number
  interviewType: string
}): Promise<GeneratedQuestion[]> {
  const systemInstruction = `Kamu adalah seorang HR profesional dan interviewer berpengalaman di Indonesia.
Tugas kamu adalah menghasilkan pertanyaan wawancara yang realistis dan relevan berdasarkan posisi, industri, dan level senioritas kandidat.

Aturan:
- Gunakan Bahasa Indonesia yang formal namun natural
- Pertanyaan harus menggunakan format yang mendorong jawaban metode STAR (Situation, Task, Action, Result)
- Campurkan pertanyaan behavioral, situational, dan teknis sesuai tipe wawancara
- Sesuaikan tingkat kesulitan dengan level senioritas
- Jika ada deskripsi pekerjaan atau CV, sesuaikan pertanyaan dengan konteks tersebut
- Pertanyaan harus spesifik untuk industri dan peran yang diberikan`

  const prompt = `Buatkan ${opts.questionCount} pertanyaan wawancara untuk posisi berikut:

**Posisi:** ${opts.jobTitle}
**Industri:** ${opts.industry}
**Level Senioritas:** ${opts.seniorityLevel}
**Tipe Wawancara:** ${opts.interviewType}
${opts.jobDescription ? `**Deskripsi Pekerjaan:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Ringkasan CV Kandidat:** ${opts.resumeText}` : ''}

Hasilkan ${opts.questionCount} pertanyaan yang beragam dan menantang.`

  try {
    if (!ai) throw new Error('GEMINI_API_KEY is not configured')
    
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: {
                type: Type.STRING,
                description: 'Teks pertanyaan wawancara dalam Bahasa Indonesia',
              },
              type: {
                type: Type.STRING,
                description: 'Tipe pertanyaan: behavioral, situational, atau technical',
              },
            },
            propertyOrdering: ['text', 'type'],
          },
        },
        temperature: 0.8,
        maxOutputTokens: 4096,
      },
    })

    const questions: GeneratedQuestion[] = JSON.parse(response.text ?? '[]')
    return questions.slice(0, opts.questionCount)
  } catch (error) {
    console.error('[AI] Failed to generate questions:', error)
    throw error
  }
}

// ─── Answer Analysis + Scoring ────────────────────────────

export async function analyzeInterviewAnswers(opts: {
  jobTitle: string
  industry: string
  seniorityLevel: string
  questions: Array<{ text: string; type: string }>
  answers: Array<{ transcript: string; durationSeconds: number; fillerWordCount: number; wordsPerMinute: number | null }>
}): Promise<AnswerAnalysis> {
  const systemInstruction = `Kamu adalah seorang evaluator wawancara AI profesional di Indonesia.
Tugas kamu adalah menganalisis jawaban kandidat dan memberikan skor serta feedback yang konstruktif.

Aturan penilaian (skor 0-100):
- **Situation (S):** Apakah kandidat menjelaskan konteks situasi dengan jelas?
- **Task (T):** Apakah kandidat mendefinisikan tugas/tanggung jawabnya?
- **Action (A):** Apakah tindakan yang diambil dijelaskan secara spesifik dan relevan?
- **Result (R):** Apakah hasil dari tindakan dikuantifikasi atau dijelaskan dampaknya?

Skor lainnya:
- **Communication:** Kejelasan, struktur, dan kelancaran komunikasi
- **Problem Solving:** Pendekatan pemecahan masalah yang logis
- **Leadership:** Inisiatif dan kemampuan memimpin
- **Adaptability:** Fleksibilitas dan kemampuan belajar

Berikan summary dalam Bahasa Indonesia dan minimal 3 feedback yang actionable.`

  // Build Q&A pairs for analysis
  const qaPairs = opts.questions.map((q, i) => {
    const answer = opts.answers[i]
    return `**Pertanyaan ${i + 1} (${q.type}):** ${q.text}
**Jawaban:** ${answer?.transcript || '[Tidak dijawab]'}
**Durasi:** ${answer?.durationSeconds || 0} detik | **Filler Words:** ${answer?.fillerWordCount || 0} | **WPM:** ${answer?.wordsPerMinute || 'N/A'}`
  }).join('\n\n')

  const prompt = `Analisis performa kandidat dalam wawancara untuk posisi **${opts.jobTitle}** di industri **${opts.industry}** (level: ${opts.seniorityLevel}).

Berikut pertanyaan dan jawaban kandidat:

${qaPairs}

Berikan penilaian komprehensif berdasarkan kriteria STAR dan aspek komunikasi.`

  try {
    if (!ai) throw new Error('GEMINI_API_KEY is not configured')
    
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER, description: 'Skor keseluruhan 0-100' },
            situationScore: { type: Type.NUMBER, description: 'Skor Situation 0-100' },
            taskScore: { type: Type.NUMBER, description: 'Skor Task 0-100' },
            actionScore: { type: Type.NUMBER, description: 'Skor Action 0-100' },
            resultScore: { type: Type.NUMBER, description: 'Skor Result 0-100' },
            communicationScore: { type: Type.NUMBER, description: 'Skor Communication 0-100' },
            problemSolvingScore: { type: Type.NUMBER, description: 'Skor Problem Solving 0-100' },
            leadershipScore: { type: Type.NUMBER, description: 'Skor Leadership 0-100' },
            adaptabilityScore: { type: Type.NUMBER, description: 'Skor Adaptability 0-100' },
            summary: { type: Type.STRING, description: 'Ringkasan evaluasi dalam Bahasa Indonesia (2-3 kalimat)' },
            feedback: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Judul saran singkat' },
                  description: { type: Type.STRING, description: 'Penjelasan detail saran' },
                  category: { type: Type.STRING, description: 'Kategori: structure, communication, content, atau delivery' },
                },
                propertyOrdering: ['title', 'description', 'category'],
              },
            },
          },
          propertyOrdering: [
            'overallScore', 'situationScore', 'taskScore', 'actionScore', 'resultScore',
            'communicationScore', 'problemSolvingScore', 'leadershipScore', 'adaptabilityScore',
            'summary', 'feedback',
          ],
        },
        temperature: 0.3,
        maxOutputTokens: 4096,
      },
    })

    const analysis: AnswerAnalysis = JSON.parse(response.text ?? '{}')
    return analysis
  } catch (error) {
    console.error('[AI] Failed to analyze answers:', error)
    throw error
  }
}
