import { NextRequest, NextResponse } from 'next/server'
import { apiHandler, requireAuth, parseJsonBody, ApiError } from '@/lib/api-handler'
import { ai, TTS_MODEL } from '@/lib/ai-client'

interface TtsBody {
  text: string
  voice?: string
  gender?: string
  language?: string
}

export const POST = apiHandler(async (request: NextRequest) => {
  await requireAuth()

  const body = await parseJsonBody<TtsBody>(request)
  const { text, voice, gender, language } = body

  if (!text) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Text wajib diisi.')
  }

  // ponytail: OpenRouter Fish Audio S2.1 Pro is primary; ElevenLabs is fallback ceiling — remove fallback when Fish stable
  if (ai) {
    try {
      const openRouterKey = process.env.OPENROUTER_API_KEY
      if (openRouterKey) {
        // Fish Audio voice IDs (user-provided reference voices)
        const FISH_VOICES: Record<string, string> = {
          'en_female': '933563129e564b19a115bedd57b7406a',
          'en_male': '0a8f443cf9c34f6f848e01ea7260c549',
          'id_male': '3dc911d62f3c493089de89cac9146cfd',
          'id_female': '040f6bada2524a5a84ed42bda2a13610',
        }
        const voiceKey = `${language === 'en' ? 'en' : 'id'}_${gender === 'female' ? 'female' : 'male'}`
        const fishVoice = FISH_VOICES[voiceKey]

        const res = await fetch('https://openrouter.ai/api/v1/audio/speech', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://gaskarir.ai',
            'X-Title': 'GasKarir',
          },
          body: JSON.stringify({
            model: TTS_MODEL,
            input: text,
            voice: fishVoice,
            response_format: 'mp3',
          }),
        })

        if (res.ok) {
          const arrayBuffer = await res.arrayBuffer()
          const buffer = Buffer.from(arrayBuffer)
          return new NextResponse(buffer, {
            headers: {
              'Content-Type': 'audio/mpeg',
              'Content-Length': buffer.byteLength.toString(),
            },
          })
        }
        console.warn('[TTS] Fish Audio via OpenRouter failed:', res.status, await res.text().catch(() => ''))
      }
    } catch (e) {
      console.warn('[TTS] Fish Audio error, falling back:', e)
    }
  }

  // Fallback: ElevenLabs (if configured)
  const elevenLabsKey = process.env.ELEVENLABS_API_KEY
  if (elevenLabsKey) {
    let voiceId = voice
    if (!voiceId || voiceId === 'alloy' || voiceId === 'shimmer' || voiceId === 'onyx') {
      const isEn = language === 'en'
      const isFemale = gender === 'female'
      if (isEn) {
        voiceId = isFemale ? 'l4Coq6695JDX9xtLqXDE' : '1SM7GgM6IMuvQlz2BwM3'
      } else {
        voiceId = isFemale ? 'X5MLBoL2nAT0ClMkxsxn' : 'zmqLb9Ysr8fUvDD7hXK8'
      }
    }
    if (!voiceId) voiceId = 'pNInz6obpgDQGcFmaJgB'

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        Accept: 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': elevenLabsKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    })

    if (!response.ok) {
      console.error('[TTS] ElevenLabs Error:', response.status)
      throw new ApiError(502, 'TTS_ERROR', 'Gagal menghasilkan audio. Coba lagi nanti.')
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': buffer.byteLength.toString(),
      },
    })
  }

  throw new ApiError(500, 'CONFIG_ERROR', 'TTS service tidak tersedia saat ini. Set OPENROUTER_API_KEY atau ELEVENLABS_API_KEY.')
})
