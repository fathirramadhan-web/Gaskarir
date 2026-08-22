import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { SavedSearchService } from '@/services/saved-search.service'

// POST /api/jobs/saved-searches/[id]/check — re-run a saved search, count new listings
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const searches = await SavedSearchService.list(user.id)
    const search = searches.find(s => s.id === id)
    if (!search) return NextResponse.json({ error: 'Pencarian tidak ditemukan.' }, { status: 404 })

    // Re-run scrape via internal search API (server-side fetch keeps session cookie)
    const origin = new URL(request.url).origin
    const res = await fetch(`${origin}/api/jobs/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        cookie: request.headers.get('cookie') || '',
      },
      body: JSON.stringify({
        query: search.query,
        location: search.location || '',
        cvText: '',
        sources: ['indeed'],
      }),
    })
    if (!res.ok) {
      return NextResponse.json({ error: 'Gagal menjalankan pencarian ulang.' }, { status: 502 })
    }
    const json = await res.json()
    const listings: { externalId?: string; matchScore?: number | null }[] = json?.data || []

    const prevSeen = new Set(search.last_seen_external_ids || [])
    const currentIds = listings.map(l => l.externalId).filter((x): x is string => !!x)

    // First run: baseline only, no "new" count
    let newCount = 0
    if (search.last_run_at) {
      newCount = currentIds.filter(cid => !prevSeen.has(cid)).length
      if (search.min_match > 0) {
        newCount = listings.filter(l => l.externalId && !prevSeen.has(l.externalId)
          && l.matchScore != null && l.matchScore >= search.min_match).length
      }
    }

    await SavedSearchService.markRun(user.id, id, currentIds, newCount)
    return NextResponse.json({ data: { total: listings.length, newCount, firstRun: !search.last_run_at } })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
