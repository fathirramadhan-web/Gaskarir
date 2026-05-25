import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateCVSectionContent } from '@/services/ai.service'

// POST /api/cv/generate-content — AI generate section content
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { section, context, language } = body

    if (!section || !context) {
      return NextResponse.json({ error: 'section and context are required' }, { status: 400 })
    }

    const content = await generateCVSectionContent({ section, context, language })
    return NextResponse.json({ data: { content } })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
