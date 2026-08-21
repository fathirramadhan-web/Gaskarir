import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CvTailorService } from '@/services/cv-tailor.service'
import { cvTailorSchema } from '@/lib/schemas'
import type { CVBuildData } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { cvData, jobDescription } = cvTailorSchema.parse(body)

    const tailoredCvData = await CvTailorService.tailorCV(cvData as unknown as CVBuildData, jobDescription)

    return NextResponse.json({ data: tailoredCvData }, { status: 200 })
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Data tidak valid', details: error.message }, { status: 400 })
    }
    console.error('API /cv/tailor error:', error)
    const message = error instanceof Error ? error.message : 'Gagal tailor CV, coba lagi.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
