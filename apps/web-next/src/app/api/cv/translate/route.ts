import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { translateText } from '@/services/ai.service'
import { cvTranslateSchema } from '@/lib/schemas'
import { ZodError } from 'zod'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { text, targetLang } = cvTranslateSchema.parse(body)

    const translatedText = await translateText(text, targetLang || 'id')

    return NextResponse.json({ translated: translatedText })
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      const messages = error.issues.map(e => e.message).join('; ')
      return NextResponse.json({ error: 'Data tidak valid', details: messages }, { status: 400 })
    }
    console.error('Translation error:', error)
    const message = error instanceof Error ? error.message : 'Translation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
