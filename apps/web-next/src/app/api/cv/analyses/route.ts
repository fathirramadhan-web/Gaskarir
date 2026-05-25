import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CVBuilderService } from '@/services/cv-builder.service'

// GET /api/cv/analyses - list user's CV analyses
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const analyses = await CVBuilderService.listAnalyses(user.id)
    return NextResponse.json({ data: analyses })
  } catch (error: unknown) {
    console.error('[API Error] Failed to list CV analyses:', error)
    return NextResponse.json({ error: 'Gagal mengambil riwayat analisis CV.' }, { status: 500 })
  }
}
