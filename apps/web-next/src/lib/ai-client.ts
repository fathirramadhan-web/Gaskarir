import OpenAI from 'openai'

const apiKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY

export const ai = apiKey
  ? new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://gaskarir.ai',
        'X-Title': 'GasKarir',
      },
    })
  : null

export const AI_MODEL = process.env.AI_MODEL || 'google/gemini-2.5-flash-lite'
// Fish Audio S2.1 Pro via OpenRouter for TTS
export const TTS_MODEL = process.env.TTS_MODEL || 'fish-audio/s2.1-pro-free:free'
