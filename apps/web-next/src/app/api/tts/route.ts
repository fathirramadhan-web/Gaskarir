import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export async function POST(request: Request) {
  try {
    const { text, voice = 'alloy' } = await request.json()

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 })
    }

    const openrouterKey = process.env.OPENROUTER_API_KEY
    const openaiKey = process.env.OPENAI_API_KEY

    // Try OpenRouter gpt-4o-audio-preview (Primary)
    if (openrouterKey) {
      try {
        console.log('[TTS] Final Attempt: OpenRouter gpt-4o-audio-preview-2024-10-01...')
        const or = new OpenAI({
          baseURL: 'https://openrouter.ai/api/v1',
          apiKey: openrouterKey,
          defaultHeaders: {
            'HTTP-Referer': 'https://latview.ai',
            'X-Title': 'Latview AI',
          },
        })

        const stream = await or.chat.completions.create({
          model: 'openai/gpt-4o-audio-preview-2024-10-01',
          modalities: ['text', 'audio'],
          audio: { 
            voice: 'alloy', // Use standard alloy for best compatibility
            format: 'wav' 
          },
          messages: [
            { 
              role: 'user', 
              content: text 
            }
          ],
          stream: true
        } as any)

        let audioDataBase64 = ''
        
        for await (const chunk of stream) {
          const audioChunk = (chunk as any).choices[0]?.delta?.audio?.data
          if (audioChunk) {
            audioDataBase64 += audioChunk
          }
        }
        
        if (audioDataBase64) {
          console.log('[TTS] SUCCESS at last!')
          const buffer = Buffer.from(audioDataBase64, 'base64')
          return new Response(buffer, {
            headers: {
              'Content-Type': 'audio/wav',
              'Content-Length': buffer.byteLength.toString(),
            },
          })
        }
      } catch (err: any) {
        console.error('[TTS] OpenRouter Final Attempt Failed:', err.message)
      }
    }

    // Fallback to OpenAI
    if (openaiKey) {
      try {
        const openai = new OpenAI({ apiKey: openaiKey })
        const mp3 = await openai.audio.speech.create({
          model: 'tts-1',
          voice: 'alloy',
          input: text,
        })
        const buffer = Buffer.from(await mp3.arrayBuffer())
        return new Response(buffer, {
          headers: { 'Content-Type': 'audio/mpeg' },
        })
      } catch (err: any) {
        console.warn('[TTS] OpenAI Fallback Failed:', err.message)
      }
    }

    return NextResponse.json({ error: 'TTS Service Unavailable' }, { status: 503 })

  } catch (error: any) {
    console.error('[TTS] Critical Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
