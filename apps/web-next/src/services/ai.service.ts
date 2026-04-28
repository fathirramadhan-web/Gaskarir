import OpenAI from 'openai'

// Initialize OpenAI client pointing to OpenRouter
const apiKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY

const ai = apiKey 
  ? new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://latview.ai',
        'X-Title': 'Latview',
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
- MUST focus on these fundamental introductory topics, BUT use natural, VARIED phrasing every time (do not repeat the exact same questions). Topics:
  1. Self-introduction / Background (e.g., "Tell me a bit about yourself", "Could you walk me through your background?")
  2. Strengths and Weaknesses (e.g., "What do you consider your biggest strengths?", "Where do you think you could improve?")
  3. Expectations and hypothetical rejection (e.g., "Why do you want to work here?", "What would be your next step if you don't get this role?")
- The key is VERY BASIC questions only. IMPORTANT: DO NOT include conversational greetings like "Hello" or "Hi" in the questions, as greetings are handled separately by the system. STRICTLY FORBIDDEN to ask any technical questions.`
:
`- Questions should encourage the STAR (Situation, Task, Action, Result) method.
- Mix behavioral, situational, and technical questions according to the interview type.
- Questions must be specific to the industry and role.`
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
- WAJIB berikan pertanyaan tentang topik fundamental berikut, TAPI gunakan variasi kalimat yang natural dan BEDA-BEDA setiap waktu (jangan mengulang kalimat baku yang itu-itu saja). Topiknya:
  1. Perkenalan Diri (Contoh variasi: "Bisa ceritakan sedikit tentang latar belakang Anda?", "Mohon ceritakan pengalaman kerja Anda sejauh ini.")
  2. Kelebihan dan Kekurangan (Contoh variasi: "Apa yang menjadi kekuatan terbesar Anda?", "Hal apa yang menurut Anda masih perlu ditingkatkan?")
  3. Motivasi & Ekspektasi (Contoh variasi: "Mengapa Anda tertarik melamar di perusahaan ini?", "Jika Anda tidak diterima di sini, apa rencana Anda ke depannya?")
- HANYA TANYAKAN HAL-HAL DASAR HR. PENTING: JANGAN PERNAH menambahkan basa-basi sapaan seperti "Halo" atau "Selamat pagi" di dalam pertanyaan karena sapaan sudah ditangani oleh sistem terpisah. DILARANG KERAS menanyakan hal teknis pekerjaan.`
:
`- Pertanyaan harus menggunakan format yang mendorong jawaban metode STAR (Situation, Task, Action, Result).
- Campurkan pertanyaan behavioral, situational, dan teknis sesuai tipe wawancara.
- Pertanyaan harus spesifik untuk industri dan peran yang diberikan.`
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

Generate ${opts.questionCount} ${opts.interviewType === 'behavioral' ? 'very simple and basic' : 'diverse and challenging'} questions.`
    : `Buatkan ${opts.questionCount} pertanyaan wawancara untuk posisi berikut:

**Posisi:** ${opts.jobTitle}
**Industri:** ${opts.industry}
**Level Senioritas:** ${opts.seniorityLevel}
**Tipe Wawancara:** ${opts.interviewType}
${opts.jobDescription ? `**Deskripsi Pekerjaan:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Ringkasan CV Kandidat:** ${opts.resumeText}` : ''}

Hasilkan ${opts.questionCount} pertanyaan yang ${opts.interviewType === 'behavioral' ? 'sangat sederhana dan dasar' : 'beragam dan menantang'}.`;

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
      temperature: 0.8,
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

Provide a summary, at least 3 actionable feedback items, and "Question Reviews" for every question: summarize what the candidate answered, and provide a concrete, high-quality "Example Answer" that follows the STAR method or best professional practices. Write in English.`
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
Serta wajib berikan "Review Pertanyaan" untuk SEMUA pertanyaan yang diajukan: rangkum jawaban kandidat, lalu berikan "Contoh Jawaban Terbaik" (example answer) yang aplikatif dan ideal berdasarkan kriteria STAR/profesionalisme.`;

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

export async function generateAnswerFeedback(opts: {
  jobTitle: string
  questionText: string
  questionType: string
  transcript: string
  durationSeconds: number
  language?: 'id' | 'en'
  generateNextQuestion?: boolean
  interviewType?: string
}): Promise<AnswerFeedback> {
  const lang = opts.language || 'id'

  const requiredProps: Record<string, any> = {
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
${opts.generateNextQuestion ? nextQuestionAdviserEn : ''}`
    : `Anda adalah ${personaLabelId}.
Aturan MUTLAK untuk memberikan feedback jawaban (comment):
${feedbackRulesId}
3. JANGAN gunakan kata-kata transisi yang menggantung seperti "nah" atau "lalu".
4. SANGAT SINGKAT. MAKSIMAL 1 KALIMAT PENDEK untuk comment.
5. Contoh respon yang benar: "Baik." atau "Oke, menarik." atau "Tidak masalah, mari kita beralih ke hal lain."
${opts.generateNextQuestion ? nextQuestionAdviserId : ''}`

  const prompt = lang === 'en'
    ? `Position: ${opts.jobTitle}
Question (${opts.questionType}): ${opts.questionText}
Candidate Answer: ${opts.transcript || '[No answer]'}
Duration: ${opts.durationSeconds}s

Give brief interviewer feedback.${opts.generateNextQuestion ? ' And formulate the next question.' : ''}`
    : `Posisi: ${opts.jobTitle}
Pertanyaan (${opts.questionType}): ${opts.questionText}
Jawaban Kandidat: ${opts.transcript || '[Tidak dijawab]'}
Durasi: ${opts.durationSeconds} detik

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
      temperature: 0.5,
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

    const messages: any[] = [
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

    const messages: any[] = [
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
- Keep it concise but comprehensive (max 3-4 short paragraphs).
- If it's a behavioral or situational question, use the STAR (Situation, Task, Action, Result) method.
- MUST RESPOND ENTIRELY IN ENGLISH.
${opts.resumeText ? `- IMPORTANT: Tailor the answer using the following user resume/profile context to make it highly personalized:\n${opts.resumeText}` : ''}`
    : `Kamu adalah pelatih karir profesional. Pengguna sedang berlatih untuk wawancara posisi ${opts.jobTitle}.
Berikan contoh jawaban yang berkualitas tinggi dan profesional untuk pertanyaan wawancara yang diberikan.
Aturan MUTLAK:
- HANYA berikan teks jawaban contohnya saja. TANPA pengantar, TANPA kesimpulan, TANPA poin-poin penjelasan di akhir.
- DILARANG KERAS memberikan basa-basi (contoh: "Tentu, saya akan bantu...", "Berikut adalah contoh jawaban...").
- DILARANG KERAS memberikan penjelasan atau breakdown mengapa jawaban tersebut bagus.
- Buat agar ringkas namun komprehensif (maksimal 3-4 paragraf pendek).
- Jika pertanyaannya bersifat behavioral atau situasional, gunakan metode STAR (Situation, Task, Action, Result).
- Gunakan bahasa Indonesia baku dan profesional.
${opts.resumeText ? `- PENTING: Sesuaikan jawaban menggunakan konteks CV/profil pengguna berikut agar sangat personal:\n${opts.resumeText}` : ''}`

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
      max_tokens: 500,
    })

    return response.choices[0]?.message?.content?.trim() || 'Maaf, gagal menghasilkan contoh jawaban.'
  } catch (error) {
    console.error('[AI] Failed to generate example answer:', error)
    throw error
  }
}


