import { GoogleGenAI } from '@google/genai'
import { CVBuildData } from '@/types'
import { ai, AI_MODEL } from '@/lib/ai-client'

const apiKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY
const FALLBACK_MODEL = 'gemini-2.5-flash'

export class CvTailorService {
  /**
   * Tailor a CV by injecting ATS keywords from a job description
   * @param cvData Base CV
   * @param jobDescription Target job description
   */
  static async tailorCV(cvData: CVBuildData, jobDescription: string): Promise<CVBuildData> {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing')
    }

    const systemPrompt = `
      You are an expert ATS (Applicant Tracking System) optimizer and professional resume writer.
      Your task is to take a given CV and a Job Description, and rewrite the CV's professional summary, 
      experience bullet points, and skills to naturally incorporate the key requirements and keywords from the Job Description.
      
      RULES:
      1. Do NOT fabricate or invent experience. Only rephrase existing experience to match the terminology of the job description.
      2. Naturally weave in keywords. Do not just blindly paste them.
      3. Keep the JSON structure identical to the input CV data. 
      4. Ensure bullet points remain concise and action-oriented (e.g., using Action Verbs, Metrics).
      
      Return ONLY a valid JSON object matching the CVBuildData structure. No markdown wrappers.
    `

    const userPrompt = `
      JOB DESCRIPTION:
      ${jobDescription}
      
      CURRENT CV DATA (JSON):
      ${JSON.stringify(cvData)}
    `

    try {
      // Primary: unified OpenRouter client
      if (ai) {
        const res = await ai.chat.completions.create({
          model: AI_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          // ponytail: response_format json_object ceiling; upgrade to structured json_schema when validated
          response_format: { type: 'json_object' },
          temperature: 0.3,
        })
        return JSON.parse(res.choices[0].message.content || '{}') as CVBuildData
      }
      // Fallback: direct Google GenAI SDK
      const genai = new GoogleGenAI({ apiKey: apiKey! })
      const response = await genai.models.generateContent({
        model: FALLBACK_MODEL,
        contents: [
          { role: 'system', parts: [{ text: systemPrompt }] },
          { role: 'user', parts: [{ text: userPrompt }] }
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3
        }
      })

      const responseText = response.text || ''
      return JSON.parse(responseText) as CVBuildData
    } catch (error) {
      console.error('Failed to tailor CV:', error)
      throw new Error('Failed to tailor CV with AI')
    }
  }
}
