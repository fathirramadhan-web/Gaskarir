import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateCVSectionContent } from '@/services/ai.service'
import { cvGenerateContentSchema } from '@/lib/schemas'

// POST /api/cv/generate-content — AI generate section content
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { section, context, language } = cvGenerateContentSchema.parse(body)

    const content = await generateCVSectionContent({ section, context, language })
    return NextResponse.json({ data: { content } })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
