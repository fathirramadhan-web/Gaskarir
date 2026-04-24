import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { text, voice, gender, language } = await request.json()

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 })
    }

    const elevenLabsKey = process.env.ELEVENLABS_API_KEY

    if (!elevenLabsKey) {
      return NextResponse.json({ error: 'ElevenLabs API Key is missing' }, { status: 500 })
    }

    // Mapping based on user provided Voice IDs
    // en male: 1SM7GgM6IMuvQlz2BwM3
    // en female: l4Coq6695JDX9xtLqXDE
    // id female: X5MLBoL2nAT0ClMkxsxn
    // id male: zmqLb9Ysr8fUvDD7hXK8
    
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

    // Fallback to Adam if somehow still empty
    if (!voiceId) voiceId = 'pNInz6obpgDQGcFmaJgB'

    console.log(`[TTS] Attempting ElevenLabs TTS | Lang: ${language} | Gender: ${gender} | Voice ID: ${voiceId}...`)

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': elevenLabsKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        }
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[TTS] ElevenLabs Error:', errorText)
      return NextResponse.json({ error: 'ElevenLabs API Error', details: errorText }, { status: response.status })
    }

    console.log('[TTS] ElevenLabs SUCCESS!')
    
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    return new Response(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': buffer.byteLength.toString(),
      },
    })

  } catch (error: any) {
    console.error('[TTS] Critical Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
