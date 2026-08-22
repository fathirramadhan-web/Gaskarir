import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { SavedSearchService } from '@/services/saved-search.service'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const searches = await SavedSearchService.list(user.id)
    return NextResponse.json({ data: searches })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json().catch(() => ({}))
    const query = typeof body.query === 'string' ? body.query.trim().substring(0, 120) : ''
    if (!query) return NextResponse.json({ error: 'Query wajib ada.' }, { status: 400 })

    const saved = await SavedSearchService.create(user.id, {
      query,
      location: typeof body.location === 'string' ? body.location.trim().substring(0, 120) : undefined,
      useCv: body.useCv === true,
      minMatch: typeof body.minMatch === 'number' ? Math.min(Math.max(body.minMatch, 0), 100) : undefined,
    })
    return NextResponse.json({ data: saved })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
