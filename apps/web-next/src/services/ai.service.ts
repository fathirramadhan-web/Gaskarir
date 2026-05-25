import OpenAI from 'openai'
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

// Initialize OpenAI client pointing to OpenRouter
const apiKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY

const ai = apiKey 
  ? new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://gaskarir.ai',
        'X-Title': 'GasKarir',
      }
    })
  : null

const MODEL = process.env.AI_MODEL || 'google/gemini-2.5-flash-lite'

// Types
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
  questionReviews: Array<{
    questionText: string
    userAnswerSummary: string
    exampleAnswer: string
  }>
}

// Question Generation
export async function generateInterviewQuestions(opts: {
  jobTitle: string
  industry: string
  seniorityLevel: string
  jobDescription?: string
  resumeText?: string
  questionCount: number
  interviewType: string
  language?: 'id' | 'en'
}): Promise<GeneratedQuestion[]> {
  const lang = opts.language || 'id';
  
  const systemInstruction = lang === 'en' 
    ? `You are a professional HR manager and experienced interviewer.
Your task is to generate realistic and relevant interview questions based on the candidate's position, industry, and seniority level.

Rules:
- Use natural and professional English.
${opts.interviewType === 'behavioral' ?
`- **CRITICAL**: Make ALL questions extremely simple and conversational.
- MUST focus on fundamental introductory HR topics, AND use highly natural, CREATIVE, and VARIED phrasing every time (never repeat the exact same questions). Pick randomly from these topics to ensure variety:
  1. Self-introduction / Background
  2. Strengths and Weaknesses
  3. Motivation and Expectations
  4. Handling Conflict or Stress
  5. Teamwork and Collaboration
  6. Adaptability and Problem Solving
  7. Career Goals and Aspirations
- The key is VERY BASIC questions only. IMPORTANT: DO NOT include conversational greetings like "Hello" or "Hi" in the questions, as greetings are handled separately by the system. STRICTLY FORBIDDEN to ask any technical questions.`
:
`- Questions should encourage the STAR (Situation, Task, Action, Result) method.
- Mix behavioral, situational, and technical questions according to the interview type.
- Questions must be specific to the industry and role.
- CRITICAL: Ensure questions are highly unique, diverse, and unpredictable each time they are generated.`
}
- Use a warm, professional, and conversational tone. Avoid sounding like a rigid list of questions.
- Adjust difficulty to seniority level.
- Incorporate context from the job description or resume if provided.`
    : `Anda adalah seorang HR profesional dan pewawancara yang formal dan tegas di Indonesia.
Tugas Anda adalah menghasilkan pertanyaan wawancara yang realistis dan relevan berdasarkan posisi, industri, dan level senioritas kandidat.

Aturan:
- Gunakan Bahasa Indonesia baku/formal yang profesional dan sopan. Gunakan sapaan 'Anda', BUKAN 'kamu'.
${opts.interviewType === 'behavioral' ?
`- **KRITIKAL**: Buat SEMUA pertanyaan menjadi jelas dan terstruktur.
- JANGAN gunakan format kompleks atau metode STAR.
- WAJIB berikan pertanyaan tentang topik fundamental HR, DAN gunakan variasi kalimat yang sangat natural, KREATIF, dan BEDA-BEDA setiap waktu (jangan pernah mengulang kalimat yang itu-itu saja). Pilih secara acak dari topik berikut untuk memastikan variasi:
  1. Perkenalan Diri / Latar Belakang
  2. Kelebihan dan Kekurangan
  3. Motivasi & Ekspektasi
  4. Penanganan Konflik atau Stres
  5. Kerja Sama Tim dan Kolaborasi
  6. Adaptabilitas dan Pemecahan Masalah
  7. Tujuan Karier dan Aspirasi
- HANYA TANYAKAN HAL-HAL DASAR HR. PENTING: JANGAN PERNAH menambahkan basa-basi sapaan seperti "Halo" atau "Selamat pagi" di dalam pertanyaan karena sapaan sudah ditangani oleh sistem terpisah. DILARANG KERAS menanyakan hal teknis pekerjaan.`
:
`- Pertanyaan harus menggunakan format yang mendorong jawaban metode STAR (Situation, Task, Action, Result).
- Campurkan pertanyaan behavioral, situational, dan teknis sesuai tipe wawancara.
- Pertanyaan harus spesifik untuk industri dan peran yang diberikan.
- KRITIKAL: Pastikan pertanyaan sangat unik, beragam, dan tidak dapat diprediksi (sangat variatif) setiap kali di-generate.`
}
- Berikan kesan profesional dengan variasi kata tanya dan hindari pertanyaan yang terdengar seperti daftar list kaku.
- Sesuaikan tingkat kesulitan dengan level senioritas.
- Jika ada deskripsi pekerjaan atau CV, sesuaikan pertanyaan dengan konteks tersebut.`;

  const prompt = lang === 'en'
    ? `Create ${opts.questionCount} interview questions for the following position:

**Position:** ${opts.jobTitle}
**Industry:** ${opts.industry}
**Seniority Level:** ${opts.seniorityLevel}
**Interview Type:** ${opts.interviewType}
${opts.jobDescription ? `**Job Description:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Candidate Resume Summary:** ${opts.resumeText}` : ''}

Generate ${opts.questionCount} ${opts.interviewType === 'behavioral' ? 'very simple and basic' : 'diverse and challenging'} questions. Be highly creative, pick random topics from the allowed list, and do not provide standard cliché questions.`
    : `Buatkan ${opts.questionCount} pertanyaan wawancara untuk posisi berikut:

**Posisi:** ${opts.jobTitle}
**Industri:** ${opts.industry}
**Level Senioritas:** ${opts.seniorityLevel}
**Tipe Wawancara:** ${opts.interviewType}
${opts.jobDescription ? `**Deskripsi Pekerjaan:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Ringkasan CV Kandidat:** ${opts.resumeText}` : ''}

Hasilkan ${opts.questionCount} pertanyaan yang ${opts.interviewType === 'behavioral' ? 'sangat sederhana dan dasar' : 'beragam dan menantang'}. Jadilah sangat kreatif, pilih topik secara acak dari daftar yang diizinkan, dan jangan memberikan pertanyaan klise yang standar.`;

  try {
    if (!ai) throw new Error('AI Provider (OpenRouter/API Key) is not configured')
    
    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'questions_list',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    type: { type: 'string', enum: ['behavioral', 'situational', 'technical'] }
                  },
                  required: ['text', 'type'],
                  additionalProperties: false
                }
              }
            },
            required: ['questions'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.9,
    })

    const content = response.choices[0]?.message?.content || '{"questions": []}'
    const data = JSON.parse(content)
    const questions: GeneratedQuestion[] = data.questions || []
    
    return questions.slice(0, opts.questionCount)
  } catch (error) {
    console.error('[AI] Failed to generate questions:', error)
    throw error
  }
}

// Answer Analysis
export async function analyzeInterviewAnswers(opts: {
  jobTitle: string
  industry: string
  seniorityLevel: string
  questions: Array<{ text: string; type: string }>
  answers: Array<{ transcript: string; durationSeconds: number; fillerWordCount: number; wordsPerMinute: number | null }>
  language?: 'id' | 'en'
}): Promise<AnswerAnalysis> {
  const lang = opts.language || 'id';

  const systemInstruction = lang === 'en'
    ? `You are a professional AI interview evaluator.
Your task is to analyze candidate answers and provide scores and constructive feedback.

Scoring Rules (0-100):
- **Situation (S):** Did the candidate clearly explain the context?
- **Task (T):** Did the candidate define their task/responsibility?
- **Action (A):** Were the actions taken specific and relevant?
- **Result (R):** Were results quantified or impacts explained?

Other Scores:
- **Communication:** Clarity, structure, and fluency.
- **Problem Solving:** Logical approach.
- **Leadership:** Initiative and leadership ability.
- **Adaptability:** Flexibility and learning ability.

Provide a summary, at least 3 actionable feedback items, and "Question Reviews" for every question: summarize what the candidate answered, and provide a concrete, high-quality "Example Answer" that sounds like a candidate speaking naturally in an interview. The example answer should be one concise first-person paragraph, usually 3-4 sentences, and may use STAR when relevant. Write in English.`
    : `Kamu adalah seorang evaluator wawancara AI yang bijak dan suportif di Indonesia.
Tugas kamu adalah menganalisis jawaban kandidat dan memberikan skor serta feedback yang membangun layaknya seorang mentor.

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

Berikan summary dalam Bahasa Indonesia yang memberikan apresiasi atas usaha kandidat dan minimal 3 feedback yang dapat langsung dipraktekkan (actionable).
Serta wajib berikan "Review Pertanyaan" untuk SEMUA pertanyaan yang diajukan: rangkum jawaban kandidat, lalu berikan "Contoh Jawaban Terbaik" (example answer) yang terdengar seperti kandidat menjawab langsung saat interview. Contoh jawaban harus berupa satu paragraf orang pertama yang natural, profesional, aplikatif, biasanya 3-4 kalimat, dan memakai STAR jika relevan.`;

  const promptHead = lang === 'en'
    ? `Analyze candidate performance in an interview for **${opts.jobTitle}** in the **${opts.industry}** industry (level: ${opts.seniorityLevel}).`
    : `Analisis performa kandidat dalam wawancara untuk posisi **${opts.jobTitle}** di industri **${opts.industry}** (level: ${opts.seniorityLevel}).`;

  const qaPairs = opts.questions.map((q, i) => {
    const answer = opts.answers[i]
    return lang === 'en'
      ? `**Question ${i + 1} (${q.type}):** ${q.text}
**Answer:** ${answer?.transcript || '[No answer]'}
**Duration:** ${answer?.durationSeconds || 0}s | **Filler Words:** ${answer?.fillerWordCount || 0} | **WPM:** ${answer?.wordsPerMinute || 'N/A'}`
      : `**Pertanyaan ${i + 1} (${q.type}):** ${q.text}
**Jawaban:** ${answer?.transcript || '[Tidak dijawab]'}
**Durasi:** ${answer?.durationSeconds || 0} detik | **Filler Words:** ${answer?.fillerWordCount || 0} | **WPM:** ${answer?.wordsPerMinute || 'N/A'}`
  }).join('\n\n')

  const promptTail = lang === 'en'
    ? `Provide a comprehensive evaluation based on STAR criteria and communication aspects.`
    : `Berikan penilaian komprehensif berdasarkan kriteria STAR dan aspek komunikasi.`;

  const prompt = `${promptHead}\n\nHere are the questions and answers:\n\n${qaPairs}\n\n${promptTail}`;

  try {
    if (!ai) throw new Error('AI Provider (OpenRouter/API Key) is not configured')
    
    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'interview_analysis',
          schema: {
            type: 'object',
            properties: {
              overallScore: { type: 'number' },
              situationScore: { type: 'number' },
              taskScore: { type: 'number' },
              actionScore: { type: 'number' },
              resultScore: { type: 'number' },
              communicationScore: { type: 'number' },
              problemSolvingScore: { type: 'number' },
              leadershipScore: { type: 'number' },
              adaptabilityScore: { type: 'number' },
              summary: { type: 'string' },
              feedback: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                    category: { type: 'string', enum: ['structure', 'communication', 'content', 'delivery'] }
                  },
                  required: ['title', 'description', 'category'],
                  additionalProperties: false
                }
              },
              questionReviews: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    questionText: { type: 'string' },
                    userAnswerSummary: { type: 'string' },
                    exampleAnswer: { type: 'string' }
                  },
                  required: ['questionText', 'userAnswerSummary', 'exampleAnswer'],
                  additionalProperties: false
                }
              }
            },
            required: [
              'overallScore', 'situationScore', 'taskScore', 'actionScore', 'resultScore',
              'communicationScore', 'problemSolvingScore', 'leadershipScore', 'adaptabilityScore',
              'summary', 'feedback', 'questionReviews'
            ],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to analyze answers:', error)
    throw error
  }
}

// Answer Feedback (real-time per question)
interface AnswerFeedback {
  comment: string
  sentiment: 'positive' | 'neutral' | 'constructive'
  nextQuestionText?: string
  nextQuestionType?: string
}

type ResponseSchemaProperty = {
  type: string
  enum?: string[]
}

export async function generateAnswerFeedback(opts: {
  jobTitle: string
  questionText: string
  questionType: string
  transcript: string
  durationSeconds: number
  language?: 'id' | 'en'
  generateNextQuestion?: boolean
  interviewType?: string
  resumeText?: string
  previousQuestions?: string[]
}): Promise<AnswerFeedback> {
  const lang = opts.language || 'id'
  const previousQuestionList = opts.previousQuestions?.length
    ? opts.previousQuestions.map((question, index) => `${index + 1}. ${question}`).join('\n')
    : ''

  const requiredProps: Record<string, ResponseSchemaProperty> = {
    comment: { type: 'string' },
    sentiment: { type: 'string', enum: ['positive', 'neutral', 'constructive'] }
  }
  
  const requiredFields = ['comment', 'sentiment']
  
  if (opts.generateNextQuestion) {
    requiredProps.nextQuestionText = { type: 'string' }
    requiredProps.nextQuestionType = { type: 'string', enum: ['behavioral', 'situational', 'technical'] }
    requiredFields.push('nextQuestionText', 'nextQuestionType')
  }

  const personaLabelEn = opts.interviewType === 'technical' ? 'Technical Manager conducting a technical interview' : 'HR Professional conducting a professional behavioral interview'
  const personaLabelId = opts.interviewType === 'technical' ? 'Pewawancara User (Manager/Atasan) yang profesional' : 'Pewawancara HR (HRD) yang profesional, tegas, dan formal'
  
  const pronounAdviserId = "Gunakan bahasa Indonesia baku/formal dan profesional (Gunakan sapaan 'Anda', BUKAN 'kamu')."

  const feedbackRulesId = `1. Berikan respon apresiasi yang natural, profesional, singkat, dan sopan (contoh: "Baik.", "Mengerti.", "Menarik.").
2. JIKA jawaban kurang baik, JANGAN PERNAH menggunakan kalimat kaku/robotik seperti "Jawaban kurang jelas" atau "Jawaban kurang lengkap". Berikan respon yang lebih humanis, netral, dan suportif (contoh: "Baik, tidak masalah.", "Saya memahami maksud Anda.", "Oke, mari kita lanjutkan.").`

  const nextQuestionAdviserEn = opts.interviewType === 'technical'
    ? `4. ALSO, formulate the next technical interview question based on the candidate's response to dig deeper into their technical skills or experience.`
    : `4. ALSO, formulate the next HR interview question based on the candidate's response. CRITICAL: ONLY ask basic HR behavioral questions (e.g., teamwork, motivation, handling stress, strengths/weaknesses). STRICTLY DO NOT ask any technical questions.`

  const nextQuestionAdviserId = opts.interviewType === 'technical' 
    ? `6. JUGA, buat pertanyaan wawancara selanjutnya secara dinamis berdasarkan jawaban kandidat untuk menggali kompetensi teknis, pengalaman project, atau studi kasus teknis terkait posisi ini. ${pronounAdviserId}`
    : `6. JUGA, buat pertanyaan wawancara HR selanjutnya secara dinamis. PENTING: HANYA tanyakan pertanyaan dasar HR (seperti motivasi, cara mengatasi masalah, kerja sama tim, kelebihan/kekurangan, atau pencapaian). DILARANG KERAS menanyakan hal teknis spesifik pekerjaan. ${pronounAdviserId}`;

  const systemInstruction = lang === 'en'
    ? `You are a ${personaLabelEn} giving very brief feedback after an answer.
Rules:
1. EXTREMELY SHORT. MAXIMUM 1 SENTENCE (max 15 words) for the comment.
2. Give a quick positive acknowledgement, then YOU MUST end your comment with a hanging transition word like "Moving on,", "Next,", or "Now," so it seamlessly connects to the next question.
3. Example comment: "Great example. Next," or "I understand. Now,"
4. MUST RESPOND ENTIRELY IN ENGLISH.
${opts.generateNextQuestion ? nextQuestionAdviserEn : ''}
${opts.generateNextQuestion ? `5. The next question MUST be relevant to the current question, the candidate's answer, and the target position. Do not introduce skills, projects, or experience that are not present in the candidate answer or candidate context.` : ''}
${opts.generateNextQuestion ? `6. Do NOT repeat or paraphrase questions that have already been asked. Choose a different topic angle, competency, project, or evidence area each time.` : ''}
${opts.generateNextQuestion && opts.resumeText ? `7. CRITICAL: Prioritize and formulate the next question by directly referencing specific experiences, skills, or projects mentioned in this candidate context:\n${opts.resumeText}` : ''}`
    : `Anda adalah ${personaLabelId}.
Aturan MUTLAK untuk memberikan feedback jawaban (comment):
${feedbackRulesId}
3. JANGAN gunakan kata-kata transisi yang menggantung seperti "nah" atau "lalu".
4. SANGAT SINGKAT. MAKSIMAL 1 KALIMAT PENDEK untuk comment.
5. Contoh respon yang benar: "Baik." atau "Oke, menarik." atau "Tidak masalah, mari kita beralih ke hal lain."
${opts.generateNextQuestion ? nextQuestionAdviserId : ''}
${opts.generateNextQuestion ? `\n7. Pertanyaan selanjutnya WAJIB nyambung dengan pertanyaan saat ini, jawaban kandidat, dan posisi yang dilamar. Jangan menyebut skill, proyek, atau pengalaman yang tidak muncul di jawaban kandidat atau konteks kandidat.` : ''}
${opts.generateNextQuestion ? `\n8. DILARANG mengulang atau memparafrase pertanyaan yang sudah ditanyakan. Ambil sudut topik, kompetensi, proyek, atau bukti pengalaman yang berbeda setiap kali.` : ''}
${opts.generateNextQuestion && opts.resumeText ? `\n9. SANGAT PENTING: Anda WAJIB memprioritaskan pembuatan pertanyaan selanjutnya dengan menggali informasi spesifik dari pengalaman, skill, atau proyek yang tertulis di dalam konteks kandidat berikut:\n${opts.resumeText}` : ''}`

  const prompt = lang === 'en'
    ? `Position: ${opts.jobTitle}
Question (${opts.questionType}): ${opts.questionText}
Candidate Answer: ${opts.transcript || '[No answer]'}
Duration: ${opts.durationSeconds}s

Candidate Context:
${opts.resumeText || '[No candidate CV/profile context available]'}

Questions already asked:
${previousQuestionList || '[No previous questions]'}

Give brief interviewer feedback.${opts.generateNextQuestion ? ' And formulate the next question.' : ''}`
    : `Posisi: ${opts.jobTitle}
Pertanyaan (${opts.questionType}): ${opts.questionText}
Jawaban Kandidat: ${opts.transcript || '[Tidak dijawab]'}
Durasi: ${opts.durationSeconds} detik

Konteks Kandidat:
${opts.resumeText || '[Tidak ada konteks CV/profil kandidat]'}

Pertanyaan yang sudah ditanyakan:
${previousQuestionList || '[Belum ada pertanyaan sebelumnya]'}

Berikan feedback singkat sebagai pewawancara.${opts.generateNextQuestion ? ' Dan buat pertanyaan selanjutnya.' : ''}`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'answer_feedback',
          schema: {
            type: 'object',
            properties: requiredProps,
            required: requiredFields,
            additionalProperties: false
          }
        }
      },
      temperature: 0.75,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to generate answer feedback:', error)
    throw error
  }
}

// Resume Text Extraction
interface ResumeExtraction {
  extractedText: string
  skills: string[]
  experienceLevel: string
  summary: string
}

interface JobAnalysis {
  jobTitle: string
  companyName: string
  industry: string
  jobDescription: string
  requirements: string[]
  responsibilities: string[]
  location: string
  jobType: string
  skills: string[]
}

export async function analyzeJobDescription(
  text: string,
  image?: { inlineData: { data: string; mimeType: string } }
): Promise<JobAnalysis> {
  const systemInstruction = `Kamu adalah AI asisten HR profesional di Indonesia.
Tugas kamu adalah menganalisis input lowongan kerja (bisa berupa teks atau gambar/screenshot) dan mengekstrak informasi terstruktur.

Aturan:
- Bersihkan judul pekerjaan agar profesional
- Identifikasi nama perusahaan dengan benar
- Kategorikan ke industri yang paling relevan (technology, finance, healthcare, education, creative, legal, engineering, marketing, hospitality, other)
- Buat deskripsi pekerjaan yang ringkas dan padat
- Ekstrak daftar requirements (kualifikasi) dan responsibilities (tanggung jawab) secara terpisah
- Identifikasi lokasi dan tipe pekerjaan (full_time, part_time, contract, internship, freelance). JANGAN masukkan provinsi ke dalam tipe pekerjaan.
- Ekstrak keahlian teknis (hard skills) dan soft skills yang spesifik dari persyaratan lowongan secara mendalam. Baru jika tidak ada sama sekali gunakan keahlian umum.`

  const prompt = `Analisis input lowongan kerja berikut dan ekstrak informasi penting dalam format JSON:

${text}`

  try {
    if (!ai) throw new Error('AI Provider (OpenRouter/API Key) is not configured')

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: systemInstruction }
    ]

    if (image) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: `data:${image.inlineData.mimeType};base64,${image.inlineData.data}`
            }
          }
        ]
      })
    } else {
      messages.push({ role: 'user', content: prompt })
    }

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'job_analysis',
          schema: {
            type: 'object',
            properties: {
              jobTitle: { type: 'string' },
              companyName: { type: 'string' },
              industry: { type: 'string' },
              jobDescription: { type: 'string' },
              requirements: { type: 'array', items: { type: 'string' } },
              responsibilities: { type: 'array', items: { type: 'string' } },
              location: { type: 'string' },
              jobType: { type: 'string', enum: ['full_time', 'part_time', 'contract', 'internship', 'freelance'] },
              skills: { type: 'array', items: { type: 'string' } }
            },
            required: ['jobTitle', 'companyName', 'industry', 'jobDescription', 'requirements', 'responsibilities', 'location', 'jobType', 'skills'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to analyze job description:', error)
    throw error
  }
}

export async function extractResumeContent(
  resumeText: string,
  image?: { inlineData: { data: string; mimeType: string } }
): Promise<ResumeExtraction> {
  const systemInstruction = `Kamu adalah AI asisten HR profesional di Indonesia.
Tugas kamu adalah menganalisis teks atau gambar CV/resume dan mengekstrak informasi penting.

Aturan:
- Jika input berupa gambar, lakukan OCR terlebih dahulu untuk memahami isinya
- Ekstrak ringkasan profil kandidat dalam Bahasa Indonesia
- Identifikasi skills teknis dan soft skills
- Perkirakan level pengalaman berdasarkan konten CV
- Jika teks tidak jelas atau bukan CV, tetap coba ekstrak informasi yang relevan`

  const prompt = `Analisis CV berikut dan ekstrak informasi penting dalam format JSON:
${resumeText ? `\n\n**Teks CV (jika ada):**\n${resumeText}` : ''}`

  try {
    if (!ai) throw new Error('AI Provider (OpenRouter/API Key) is not configured')

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: systemInstruction }
    ]

    if (image) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: `data:${image.inlineData.mimeType};base64,${image.inlineData.data}`
            }
          }
        ]
      })
    } else {
      messages.push({ role: 'user', content: prompt })
    }

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'resume_extraction',
          schema: {
            type: 'object',
            properties: {
              extractedText: { type: 'string' },
              skills: { type: 'array', items: { type: 'string' } },
              experienceLevel: { type: 'string', enum: ['intern', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'] },
              summary: { type: 'string' }
            },
            required: ['extractedText', 'skills', 'experienceLevel', 'summary'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to extract resume content:', error)
    throw error
  }
}

// Greeting Acknowledgement (dynamic response after user says they are ready)
export async function generateGreetingAcknowledgement(opts: {
  jobTitle: string
  interviewerName: string
  language?: 'id' | 'en'
}): Promise<string> {
  const lang = opts.language || 'id'

  const systemInstruction = lang === 'en'
    ? `You are a professional and warm interviewer named ${opts.interviewerName}.
The candidate just said they are ready to start the interview for the ${opts.jobTitle} position.
Give a very brief (1 sentence) and encouraging acknowledgement to kick off the session.
MUST RESPOND ENTIRELY IN ENGLISH.`
    : `Kamu adalah pewawancara profesional dan hangat bernama ${opts.interviewerName}.
Kandidat baru saja menyatakan siap untuk memulai wawancara posisi ${opts.jobTitle}.
Berikan apresiasi singkat (hanya 1 kalimat) yang menyemangati untuk memulai sesi.`

  const prompt = lang === 'en'
    ? `interviewer Name: ${opts.interviewerName}
Position: ${opts.jobTitle}
Action: Candidate is ready.`
    : `Nama Pewawancara: ${opts.interviewerName}
Posisi: ${opts.jobTitle}
Aksi: Kandidat menyatakan sudah siap.`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 100
    })

    return response.choices[0]?.message?.content?.replace(/["']/g, '').trim() || (lang === 'en' ? "Great, let's begin." : "Bagus, mari kita mulai.")
  } catch (error) {
    console.error('[AI] Failed to generate greeting acknowledgement:', error)
    return lang === 'en' ? "Great, let's begin." : "Bagus, mari kita mulai."
  }
}

// Q&A Phase (Candidate asks questions at the end of the interview)
export interface QnaResponse {
  answer: string
  shouldEnd: boolean
}

export async function answerCandidateQuestion(opts: {
  jobTitle: string
  companyName?: string | null
  questionOrStatement: string
  language?: 'id' | 'en'
}): Promise<QnaResponse> {
  const lang = opts.language || 'id'

  const systemInstruction = lang === 'en'
    ? `You are an HR professional concluding an interview for the ${opts.jobTitle} position${opts.companyName ? ` at ${opts.companyName}` : ''}.
The formal interview questions have ended, and the candidate is now given a chance to ask you questions.
Rules:
1. If the candidate asks a question, answer it concisely (max 2-3 short sentences) based on typical industry norms for this role. Then, ALWAYS ask: "Does that answer your question, or do you have any others?"
2. If the candidate says they have no more questions, are satisfied, or just say thank you (e.g., "No", "That's all", "Thank you"), respond warmly to conclude the interview (e.g., "Alright, thank you for your time today. We will be in touch.") and set shouldEnd to true.
3. Keep the tone warm, professional, and encouraging.
4. MUST RESPOND ENTIRELY IN ENGLISH.`
    : `Kamu adalah profesional HR yang sedang menutup sesi wawancara untuk posisi ${opts.jobTitle}${opts.companyName ? ` di ${opts.companyName}` : ''}.
Sesi pertanyaan utama sudah selesai, dan sekarang kandidat diberi kesempatan untuk bertanya atau memberikan pernyataan penutup.
Aturan MUTLAK:
1. Jika kandidat BERTANYA, jawab dengan singkat, padat, dan realistis (maksimal 2-3 kalimat) berdasarkan standar industri untuk peran ini. Setelah menjawab, WAJIB tanyakan: "Apakah jawaban ini sudah cukup, atau ada yang ingin ditanyakan lagi?" (Set shouldEnd: false).
2. Jika kandidat menyatakan TIDAK ADA PERTANYAAN, cukup, atau berterima kasih (contoh: "Sudah cukup", "Tidak ada", "Terima kasih"), tutup wawancara dengan ramah (contoh: "Baik, terima kasih atas waktunya. Kami akan segera menghubungi Anda.") dan set shouldEnd: true.
3. Gunakan nada bicara yang hangat, profesional, dan suportif.`

  const prompt = `Candidate's input: "${opts.questionOrStatement}"
  
Respond appropriately based on the rules.`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'qna_response',
          schema: {
            type: 'object',
            properties: {
              answer: { type: 'string' },
              shouldEnd: { type: 'boolean' }
            },
            required: ['answer', 'shouldEnd'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.5,
    })

    const content = response.choices[0]?.message?.content || '{"answer":"Baik, terima kasih. Wawancara selesai.","shouldEnd":true}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to answer candidate question:', error)
    throw error
  }
}

// ─── ASSESSMENT: Working Principle Questions ────────────────────────────────
export async function generateWorkingPrincipleQuestions(language: 'id' | 'en', companyName?: string): Promise<Array<{
  text: string
  idealAnswer: string
  explanation: string
  options: Array<{ label: string; value: string; score: number }>
}>> {
  const companyContext = companyName
    ? (language === 'en'
      ? `\nIMPORTANT: Tailor all scenarios to be relevant to working at "${companyName}". Use the company's industry, culture, and typical work environment as context for each scenario.`
      : `\nPENTING: Sesuaikan semua skenario agar relevan dengan bekerja di "${companyName}". Gunakan industri, budaya, dan lingkungan kerja khas perusahaan tersebut sebagai konteks setiap skenario.`)
    : ''

  const systemInstruction = language === 'en'
    ? `You are a professional industrial-organizational psychologist.
Generate 12 working principle fitness MULTIPLE CHOICE questions that assess a candidate's alignment with professional work values.
Each question presents a workplace scenario and asks what the candidate would do or prioritize.
For each question, provide:
- text: The scenario/question text
- idealAnswer: The ideal response explanation (for display on result page)
- explanation: Why the ideal answer scores highest (for the review page)
- options: Exactly 4 choices (A, B, C, D) with labels and scores from 0-100. One option should score 100, others should score proportionally (e.g., 75, 50, 25, 0).

Topics should cover a random mix of: integrity, teamwork, accountability, initiative, adaptability, communication, time management, conflict resolution, leadership, customer focus, innovation, and ethical decision-making.
CRITICAL: Generate HIGHLY DIVERSE, UNIQUE, and UNPREDICTABLE scenarios. Mix up contexts (remote work, different departments, different seniority levels). Do NOT use standard or cliché examples.${companyContext}`
    : `Anda adalah psikolog industri-organisasi profesional.
Buat 12 pertanyaan kecocokan prinsip kerja PILIHAN GANDA yang menilai keselarasan kandidat dengan nilai-nilai kerja profesional.
Setiap pertanyaan menyajikan skenario tempat kerja dan menanyakan apa yang akan dilakukan atau diprioritaskan kandidat.
Untuk setiap pertanyaan, berikan:
- text: Teks skenario/pertanyaan
- idealAnswer: Penjelasan respons ideal (untuk halaman hasil)
- explanation: Mengapa jawaban ideal mendapat skor tertinggi (untuk halaman review)
- options: Tepat 4 pilihan (A, B, C, D) dengan label dan skor 0-100. Satu opsi harus skor 100, lainnya proporsional (contoh: 75, 50, 25, 0).

Topik meliputi campuran acak dari: integritas, kerja tim, akuntabilitas, inisiatif, adaptabilitas, komunikasi, manajemen waktu, resolusi konflik, kepemimpinan, fokus pelanggan, inovasi, dan pengambilan keputusan etis.
KRITIKAL: Hasilkan skenario yang SANGAT BERAGAM, UNIK, dan TIDAK TERTEBAK. Variasikan konteks (kerja remote, beda departemen, interaksi lintas level jabatan). JANGAN gunakan contoh yang standar atau klise.${companyContext}

KEMBALIKAN OUTPUT DALAM FORMAT JSON SEPERTI BERIKUT:
{
  "questions": [
    {
      "text": "...",
      "idealAnswer": "...",
      "explanation": "...",
      "options": [
        { "label": "A. ...", "value": "A", "score": 100 }
      ]
    }
  ]
}`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: language === 'en'
          ? `Generate 12 highly unique and diverse working principle fitness MCQ questions${companyName ? ` for ${companyName}` : ''}. Ensure scenarios are completely different from standard typical questions.`
          : `Buat 12 pertanyaan kecocokan prinsip kerja pilihan ganda yang sangat unik dan beragam${companyName ? ` untuk ${companyName}` : ''}. Pastikan skenario yang diberikan sama sekali berbeda dari soal-soal standar pada umumnya.` }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'working_principle_questions',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    idealAnswer: { type: 'string' },
                    explanation: { type: 'string' },
                    options: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          label: { type: 'string' },
                          value: { type: 'string' },
                          score: { type: 'number' }
                        },
                        required: ['label', 'value', 'score'],
                        additionalProperties: false
                      }
                    }
                  },
                  required: ['text', 'idealAnswer', 'explanation', 'options'],
                  additionalProperties: false
                }
              }
            },
            required: ['questions'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.9,
    })

    const content = response.choices[0]?.message?.content || '{"questions":[]}'
    const data = JSON.parse(content)
    return (data.questions || []).slice(0, 12)
  } catch (error) {
    console.error('[AI] Failed to generate working principle questions:', error)
    throw error
  }
}

// ─── ASSESSMENT: Score Working Principle Answer ─────────────────────────────
export async function scoreWorkingPrincipleAnswer(opts: {
  questionText: string
  idealAnswer: string
  userAnswer: string
  language: 'id' | 'en'
}): Promise<{ score: number; feedback: string }> {
  const systemInstruction = opts.language === 'en'
    ? `You are evaluating a candidate's answer to a working principle question.
Score the answer from 0 to 100 based on how well it aligns with the ideal answer.
0 = completely misaligned, 50 = partially aligned, 100 = perfectly aligned.
Also provide brief feedback explaining the score.`
    : `Anda mengevaluasi jawaban kandidat untuk pertanyaan prinsip kerja.
Beri skor jawaban dari 0 hingga 100 berdasarkan keselarasan dengan jawaban ideal.
0 = tidak selaras, 50 = cukup selaras, 100 = selaras sempurna.
Berikan juga feedback singkat yang menjelaskan skor.`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `Question: ${opts.questionText}\nIdeal Answer: ${opts.idealAnswer}\nCandidate Answer: ${opts.userAnswer}` }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'score_result',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            },
            required: ['score', 'feedback'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{"score":50,"feedback":"N/A"}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to score working principle:', error)
    return { score: 50, feedback: 'Scoring unavailable' }
  }
}

// ─── ASSESSMENT: Cognitive IQ Questions ─────────────────────────────────────
export async function generateCognitiveIQQuestions(language: 'id' | 'en'): Promise<Array<{
  text: string
  category: string
  options: Array<{ label: string; value: string }>
  correctAnswer: string
  explanation: string
}>> {
  const systemInstruction = language === 'en'
    ? `You are a psychometrician designing a cognitive ability test.
Generate 40 multiple-choice questions (A-E) across 4 categories:
- Verbal Reasoning (10 questions): vocabulary, analogies, sentence completion
- Numerical Reasoning (10 questions): number series, arithmetic, percentages
- Logical Reasoning (10 questions): patterns, syllogisms, deductive reasoning
- Spatial Reasoning (10 questions): shape rotation, pattern matching, spatial visualization. (IMPORTANT: Questions must be 100% text-based. NEVER refer to images or "the following figure". Use pure text descriptions like directions, 3D coordinate changes, or mental folding).

CRITICAL: Generate HIGHLY DIVERSE, UNIQUE, and UNPREDICTABLE questions. Do NOT repeat standard IQ questions. Invent new concepts, unusual number sequences, and creative word analogies.
IMPORTANT: Ensure all mathematical calculations and logical deductions are 100% flawless.

Each question must have exactly 5 options (A, B, C, D, E), one correct answer, and a step-by-step explanation.
Questions should range from easy to very difficult. Make them genuinely challenging.`
    : `Anda adalah psikometris yang merancang tes kemampuan kognitif.
Buat 40 soal pilihan ganda (A-E) dalam 4 kategori:
- Penalaran Verbal (10 soal): kosakata, analogi, melengkapi kalimat
- Penalaran Numerik (10 soal): deret angka, aritmatika, persentase
- Penalaran Logis (10 soal): pola, silogisme, penalaran deduktif
- Penalaran Spasial (10 soal): rotasi bentuk, pencocokan pola, visualisasi spasial. (PENTING: Soal harus 100% berbasis teks. JANGAN PERNAH merujuk pada gambar, grafik, atau "perhatikan gambar berikut". Gunakan deskripsi teks seperti arah mata angin, lipatan kertas maya, atau perubahan posisi geometris murni).

KRITIKAL: Hasilkan soal yang SANGAT BERAGAM, UNIK, dan TIDAK TERTEBAK. JANGAN mengulang soal tes IQ standar. Ciptakan konsep baru, deret angka yang tidak biasa, dan analogi kata yang kreatif.
PENTING: Pastikan semua perhitungan matematika dan deduksi logika 100% akurat dan tanpa cacat.

Setiap soal harus punya tepat 5 pilihan (A, B, C, D, E), satu jawaban benar, dan penjelasan langkah demi langkah.
Soal harus bervariasi dari mudah hingga sangat sulit. Buat yang benar-benar menantang.

KEMBALIKAN OUTPUT DALAM FORMAT JSON SEPERTI BERIKUT:
{
  "questions": [
    {
      "text": "...",
      "category": "verbal|numerical|logical|spatial",
      "options": [
        { "label": "A. ...", "value": "A" }
      ],
      "correctAnswer": "A",
      "explanation": "..."
    }
  ]
}`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: language === 'en' ? 'Generate 40 highly unique cognitive IQ test questions. Ensure no repetition from standard typical tests.' : 'Buat 40 soal tes IQ kognitif yang sangat unik. Pastikan tidak ada pengulangan dari soal tes standar.' }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'cognitive_iq_questions',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    category: { type: 'string' },
                    options: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          label: { type: 'string' },
                          value: { type: 'string' }
                        },
                        required: ['label', 'value'],
                        additionalProperties: false
                      }
                    },
                    correctAnswer: { type: 'string' },
                    explanation: { type: 'string' }
                  },
                  required: ['text', 'category', 'options', 'correctAnswer', 'explanation'],
                  additionalProperties: false
                }
              }
            },
            required: ['questions'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.9,
    })

    const content = response.choices[0]?.message?.content || '{"questions":[]}'
    const data = JSON.parse(content)
    return (data.questions || []).slice(0, 40)
  } catch (error) {
    console.error('[AI] Failed to generate cognitive IQ questions:', error)
    throw error
  }
}

// ─── ASSESSMENT: PAPIKostick Questions ──────────────────────────────────────
export async function generatePAPIKostickQuestions(language: 'id' | 'en'): Promise<Array<{
  pairA: string
  pairB: string
  categoryA: string
  categoryB: string
}>> {
  const categories = 'N,G,A,L,P,I,T,V,X,S,B,O,R,D,C,Z,E,K,F,W'

  const systemInstruction = language === 'en'
    ? `You are a psychometrician specializing in the PAPI Kostick personality assessment.
Generate 90 forced-choice statement pairs for the PAPI Kostick Ver 2 test.
Each pair has two statements (pairA and pairB), each belonging to one of the 20 PAPI categories:
${categories}

Rules:
- Each category should appear approximately 9 times total across all pairs
- Statements should be work-related and begin with "I..." or describe a work preference
- Each pair should have statements from DIFFERENT categories
- Each pair must contrast two opposite or competing work preferences in the SAME situation, not two unrelated good traits
- Good contrasts include: working independently vs working with a team, leading vs supporting, moving fast vs checking details, following rules vs adapting flexibly, deciding quickly vs analyzing longer, seeking visibility vs working behind the scenes
- Both statements must sound equally positive and socially acceptable; avoid making one option obviously better, lazy, unethical, or negative
- Do not create pairs where both statements point in the same direction, such as "I like helping the team" vs "I like collaborating with coworkers"
- Valid example: pairA "I prefer completing tasks independently." and pairB "I prefer completing tasks together with a team."
- Statements should be balanced (neither obviously "better" than the other)
- categoryA and categoryB indicate which PAPI category each statement maps to`
    : `Anda adalah psikometris yang mengkhususkan diri dalam asesmen kepribadian PAPI Kostick.
Buat 90 pasang pernyataan forced-choice untuk tes PAPI Kostick Ver 2.
Setiap pasangan punya dua pernyataan (pairA dan pairB), masing-masing termasuk salah satu dari 20 kategori PAPI:
${categories}

Aturan:
- Setiap kategori harus muncul kira-kira 9 kali total di semua pasangan
- Pernyataan harus terkait pekerjaan dan dimulai dengan "Saya..." atau menggambarkan preferensi kerja
- Setiap pasangan harus punya pernyataan dari kategori BERBEDA
- Setiap pasangan harus saling berlawanan atau menjadi dua preferensi kerja yang berkompetisi dalam SITUASI YANG SAMA, bukan dua sifat baik yang tidak berhubungan
- Contoh kontras yang baik: bekerja sendiri vs bekerja dalam tim, memimpin vs mendukung, bergerak cepat vs memeriksa detail, mengikuti aturan vs beradaptasi fleksibel, cepat mengambil keputusan vs menganalisis lebih lama, ingin terlihat vs bekerja di balik layar
- Kedua pernyataan harus sama-sama positif dan wajar secara sosial; jangan membuat salah satu pilihan terdengar lebih baik, malas, tidak etis, atau negatif
- Jangan membuat pasangan yang arahnya sama, seperti "Saya suka membantu tim" vs "Saya suka berkolaborasi dengan rekan kerja"
- Contoh valid: pairA "Saya lebih suka menyelesaikan pekerjaan sendiri." dan pairB "Saya lebih suka menyelesaikan pekerjaan bersama tim."
- Pernyataan harus seimbang (tidak ada yang jelas "lebih baik")
- categoryA dan categoryB menunjukkan kategori PAPI masing-masing pernyataan

KEMBALIKAN OUTPUT DALAM FORMAT JSON SEPERTI BERIKUT:
{
  "pairs": [
    {
      "pairA": "...",
      "pairB": "...",
      "categoryA": "...",
      "categoryB": "..."
    }
  ]
}`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: language === 'en' ? 'Generate 90 PAPI Kostick forced-choice pairs. Every pair must be a clear behavioral contrast between two balanced work preferences.' : 'Buat 90 pasang pernyataan PAPI Kostick forced-choice. Setiap pasangan wajib menjadi kontras perilaku yang jelas antara dua preferensi kerja yang sama-sama seimbang.' }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'papi_kostick_questions',
          schema: {
            type: 'object',
            properties: {
              pairs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    pairA: { type: 'string' },
                    pairB: { type: 'string' },
                    categoryA: { type: 'string' },
                    categoryB: { type: 'string' }
                  },
                  required: ['pairA', 'pairB', 'categoryA', 'categoryB'],
                  additionalProperties: false
                }
              }
            },
            required: ['pairs'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.45,
    })

    const content = response.choices[0]?.message?.content || '{"pairs":[]}'
    const data = JSON.parse(content)
    return (data.pairs || []).slice(0, 90)
  } catch (error) {
    console.error('[AI] Failed to generate PAPI Kostick questions:', error)
    throw error
  }
}

// ─── CV: ATS Analysis ───────────────────────────────────────────────────────
export async function analyzeCVForATS(cvText: string, jobDescription?: string): Promise<{
  atsScore: number
  keywordScore: number
  formatScore: number
  sectionFeedback: Array<{ section: string; score: number; feedback: string; suggestions: string[] }>
  suggestions: string[]
  matchedKeywords: string[]
  missingKeywords: string[]
}> {
  const systemInstruction = `Anda adalah ahli ATS (Applicant Tracking System) dan HR profesional.
Analisis CV berikut dan berikan penilaian ATS yang komprehensif.

Evaluasi berdasarkan:
1. atsScore (0-100): Skor keseluruhan ATS compatibility
2. keywordScore (0-100): Relevansi dan densitas keyword industri
3. formatScore (0-100): Kualitas format (heading jelas, bullet points, konsistensi)
4. sectionFeedback: Feedback per section (Personal Info, Summary, Experience, Education, Skills)
5. suggestions: Saran perbaikan umum
6. matchedKeywords: Keywords yang sudah ada di CV
7. missingKeywords: Keywords penting yang belum ada

${jobDescription ? `Job Description untuk referensi keyword matching:\n${jobDescription}` : 'Evaluasi secara umum tanpa job description spesifik.'}`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `Analisis CV berikut:\n\n${cvText}` }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'ats_analysis',
          schema: {
            type: 'object',
            properties: {
              atsScore: { type: 'number' },
              keywordScore: { type: 'number' },
              formatScore: { type: 'number' },
              sectionFeedback: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    section: { type: 'string' },
                    score: { type: 'number' },
                    feedback: { type: 'string' },
                    suggestions: { type: 'array', items: { type: 'string' } }
                  },
                  required: ['section', 'score', 'feedback', 'suggestions'],
                  additionalProperties: false
                }
              },
              suggestions: { type: 'array', items: { type: 'string' } },
              matchedKeywords: { type: 'array', items: { type: 'string' } },
              missingKeywords: { type: 'array', items: { type: 'string' } }
            },
            required: ['atsScore', 'keywordScore', 'formatScore', 'sectionFeedback', 'suggestions', 'matchedKeywords', 'missingKeywords'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to analyze CV:', error)
    throw error
  }
}

// ─── CV: Generate Section Content ───────────────────────────────────────────
export async function generateCVSectionContent(opts: {
  section: 'summary' | 'experience' | 'skills' | 'projects'
  context: string
  language?: 'id' | 'en'
}): Promise<string> {
  const lang = opts.language || 'id'

  const systemInstruction = lang === 'en'
    ? `You are a professional resume writer. Generate polished, ATS-friendly content for the "${opts.section}" section of a CV.
Rules:
- Be concise and impactful
- Use action verbs
- Include quantifiable achievements where possible
- Return ONLY the content text, no formatting markup`
    : `Anda adalah penulis CV profesional. Buat konten yang dipoles dan ATS-friendly untuk bagian "${opts.section}" dari CV.
Aturan:
- Singkat dan berdampak
- Gunakan kata kerja aksi
- Sertakan pencapaian yang terukur jika memungkinkan
- Kembalikan HANYA teks konten, tanpa markup format`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `Generate content for ${opts.section}.\nContext: ${opts.context}` }
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    return response.choices[0]?.message?.content?.trim() || ''
  } catch (error) {
    console.error('[AI] Failed to generate CV content:', error)
    throw error
  }
}

// ─── JOB: Calculate Match Score ─────────────────────────────────────────────
export async function calculateJobMatchScore(cvText: string, jobDescription: string): Promise<{
  overallMatch: number
  skillsMatch: number
  experienceMatch: number
  educationMatch: number
  matchedSkills: string[]
  missingSkills: string[]
}> {
  const systemInstruction = `Anda adalah AI recruitment matching specialist.
Bandingkan CV kandidat dengan deskripsi lowongan dan hitung skor kecocokan.

Berikan skor (0-100) untuk:
- overallMatch: Kecocokan keseluruhan
- skillsMatch: Kecocokan keterampilan
- experienceMatch: Kecocokan pengalaman
- educationMatch: Kecocokan pendidikan
- matchedSkills: Daftar skill yang cocok
- missingSkills: Daftar skill yang kurang`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `CV:\n${cvText}\n\nJob Description:\n${jobDescription}` }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'job_match',
          schema: {
            type: 'object',
            properties: {
              overallMatch: { type: 'number' },
              skillsMatch: { type: 'number' },
              experienceMatch: { type: 'number' },
              educationMatch: { type: 'number' },
              matchedSkills: { type: 'array', items: { type: 'string' } },
              missingSkills: { type: 'array', items: { type: 'string' } }
            },
            required: ['overallMatch', 'skillsMatch', 'experienceMatch', 'educationMatch', 'matchedSkills', 'missingSkills'],
            additionalProperties: false
          }
        }
      },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('[AI] Failed to calculate job match:', error)
    return { overallMatch: 0, skillsMatch: 0, experienceMatch: 0, educationMatch: 0, matchedSkills: [], missingSkills: [] }
  }
}

// Example Answer Generation
export async function generateExampleAnswer(opts: {
  jobTitle: string
  questionText: string
  questionType: string
  language?: 'id' | 'en'
  resumeText?: string
}): Promise<string> {
  const lang = opts.language || 'id'

  const systemInstruction = lang === 'en'
    ? `You are an expert career coach. The user is practicing for a ${opts.jobTitle} interview.
Provide a high-quality, professional example answer for the given interview question.
Rules:
- Give ONLY the raw example answer text.
- DO NOT include conversational fillers (e.g. "Sure, I can help", "Here is an example").
- DO NOT include explanations, breakdowns, or meta-commentary about why the answer is good.
- Write as if the candidate is speaking directly in the interview, using first person ("I").
- Use one polished paragraph, not bullets. Keep it complete but concise: usually 3-5 sentences and no more than about 110 words.
- If the question is about self-introduction, include education/background, relevant experience/projects, skills learned, personal strengths, and motivation for the role.
- If the question is about salary expectation, sound flexible and realistic; mention a range only if it fits the candidate context or local market, and emphasize growth/opportunity.
- If the question is about conflict, teamwork, pressure, or problem solving, explain the situation/principle, the action taken, and the professional outcome.
- If it's a behavioral or situational question, use STAR naturally without labeling the STAR sections.
- Avoid overexplaining technical implementation details; mention only the most relevant evidence.
- Use specific facts from the candidate context when available, but do NOT invent universities, companies, organizations, durations, salary numbers, or achievements that are not provided.
- MUST RESPOND ENTIRELY IN ENGLISH.
${opts.resumeText ? `- CRITICAL: You MUST prioritize and construct this example answer by directly referencing specific experiences, skills, and projects found in the following candidate CV/Profile context:\n${opts.resumeText}` : ''}`
    : `Kamu adalah pelatih karir profesional. Pengguna sedang berlatih untuk wawancara posisi ${opts.jobTitle}.
Berikan contoh jawaban yang berkualitas tinggi dan profesional untuk pertanyaan wawancara yang diberikan.
Aturan MUTLAK:
- HANYA berikan teks jawaban contohnya saja. TANPA pengantar, TANPA kesimpulan, TANPA poin-poin penjelasan di akhir.
- DILARANG KERAS memberikan basa-basi (contoh: "Tentu, saya akan bantu...", "Berikut adalah contoh jawaban...").
- DILARANG KERAS memberikan penjelasan atau breakdown mengapa jawaban tersebut bagus.
- Tulis seolah-olah kandidat sedang menjawab langsung saat interview. Gunakan sudut pandang orang pertama ("saya").
- Gunakan satu paragraf rapi, bukan bullet point. Jawaban harus lengkap tetapi ringkas: biasanya 3-5 kalimat dan maksimal sekitar 110 kata.
- Jika pertanyaannya tentang perkenalan diri, susun jawaban dengan alur: nama/latar belakang, pendidikan atau pengalaman relevan, hal yang dipelajari, karakter/kelebihan, dan alasan tertarik pada posisi.
- Jika pertanyaannya tentang ekspektasi gaji, jawab fleksibel dan realistis; sebutkan range hanya jika sesuai konteks kandidat atau standar lokal, lalu tekankan kesempatan belajar dan berkembang.
- Jika pertanyaannya tentang konflik, kerja sama tim, tekanan kerja, atau problem solving, jelaskan prinsip/situasi, tindakan yang dilakukan, dan hasil profesionalnya.
- Jika pertanyaannya bersifat behavioral atau situasional, gunakan metode STAR secara natural tanpa menulis label Situation/Task/Action/Result.
- Jangan terlalu panjang membahas detail teknis implementasi; cukup sebut bukti atau pengalaman yang paling relevan.
- Gunakan fakta spesifik dari konteks kandidat jika tersedia, tetapi JANGAN mengarang nama kampus, perusahaan, organisasi, durasi, angka gaji, atau pencapaian yang tidak ada.
- Gunakan bahasa Indonesia baku dan profesional.
${opts.resumeText ? `- SANGAT PENTING: Anda WAJIB memprioritaskan penyusunan contoh jawaban ini dengan mengambil referensi langsung dari pengalaman kerja, skill, atau proyek spesifik yang ada pada CV/profil kandidat berikut:\n${opts.resumeText}` : ''}`

  const prompt = `[Time: ${Date.now()}]
Pertanyaan (${opts.questionType}): "${opts.questionText}"

Tolong berikan HANYA contoh jawaban terbaik untuk pertanyaan ini tanpa tambahan apapun.`

  try {
    if (!ai) throw new Error('AI Provider not configured')

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      temperature: 0.9,
      max_tokens: 420,
    })

    return response.choices[0]?.message?.content?.trim() || 'Maaf, gagal menghasilkan contoh jawaban.'
  } catch (error) {
    console.error('[AI] Failed to generate example answer:', error)
    throw error
  }
}
