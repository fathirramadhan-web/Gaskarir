import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CVBuilderService } from '@/services/cv-builder.service'

// GET /api/cv/builds — list user's CV builds
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const builds = await CVBuilderService.listBuilds(user.id)
    return NextResponse.json({ data: builds })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}

// POST /api/cv/builds — create new CV build
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const build = await CVBuilderService.createBuild(user.id, body)
    return NextResponse.json({ data: build })
  } catch (error: any) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Waduh, servernya lagi overthinking nih. Coba bentar lagi ya! 🫠' }, { status: 500 })
  }
}
