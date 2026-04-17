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
- Questions should encourage the STAR (Situation, Task, Action, Result) method.
- Mix behavioral, situational, and technical questions according to the interview type.
- Adjust difficulty to seniority level.
- Incorporate context from the job description or resume if provided.
- Questions must be specific to the industry and role.`
    : `Kamu adalah seorang HR profesional dan interviewer berpengalaman di Indonesia.
Tugas kamu adalah menghasilkan pertanyaan wawancara yang realistis dan relevan berdasarkan posisi, industri, dan level senioritas kandidat.

Aturan:
- Gunakan Bahasa Indonesia yang formal namun natural
- Pertanyaan harus menggunakan format yang mendorong jawaban metode STAR (Situation, Task, Action, Result)
- Campurkan pertanyaan behavioral, situational, dan teknis sesuai tipe wawancara
- Sesuaikan tingkat kesulitan dengan level senioritas
- Jika ada deskripsi pekerjaan atau CV, sesuaikan pertanyaan dengan konteks tersebut
- Pertanyaan harus spesifik untuk industri dan peran yang diberikan`;

  const prompt = lang === 'en'
    ? `Create ${opts.questionCount} interview questions for the following position:

**Position:** ${opts.jobTitle}
**Industry:** ${opts.industry}
**Seniority Level:** ${opts.seniorityLevel}
**Interview Type:** ${opts.interviewType}
${opts.jobDescription ? `**Job Description:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Candidate Resume Summary:** ${opts.resumeText}` : ''}

Generate ${opts.questionCount} diverse and challenging questions.`
    : `Buatkan ${opts.questionCount} pertanyaan wawancara untuk posisi berikut:

**Posisi:** ${opts.jobTitle}
**Industri:** ${opts.industry}
**Level Senioritas:** ${opts.seniorityLevel}
**Tipe Wawancara:** ${opts.interviewType}
${opts.jobDescription ? `**Deskripsi Pekerjaan:** ${opts.jobDescription}` : ''}
${opts.resumeText ? `**Ringkasan CV Kandidat:** ${opts.resumeText}` : ''}

Hasilkan ${opts.questionCount} pertanyaan yang beragam dan menantang.`;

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

Provide a summary and at least 3 actionable feedback items in English.`
    : `Kamu adalah seorang evaluator wawancara AI profesional di Indonesia.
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

Berikan summary dalam Bahasa Indonesia dan minimal 3 feedback yang actionable.`;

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
              }
            },
            required: [
              'overallScore', 'situationScore', 'taskScore', 'actionScore', 'resultScore',
              'communicationScore', 'problemSolvingScore', 'leadershipScore', 'adaptabilityScore',
              'summary', 'feedback'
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
