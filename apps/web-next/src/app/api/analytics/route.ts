import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AnalyticsService } from '@/services/analytics.service'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'stats'

    // Validate and sanitize limit parameter
    const rawLimit = searchParams.get('limit')
    let limit = type === 'history' ? 20 : 10 // defaults
    if (rawLimit !== null) {
      const parsed = parseInt(rawLimit, 10)
      if (isNaN(parsed) || parsed < 1) {
        limit = type === 'history' ? 20 : 10
      } else if (parsed > 100) {
        limit = 100
      } else {
        limit = parsed
      }
    }

    switch (type) {
      case 'stats': {
        const stats = await AnalyticsService.getUserStats(user.id)
        return NextResponse.json({ data: stats })
      }
      case 'history': {
        const history = await AnalyticsService.getScoreHistory(user.id, limit)
        return NextResponse.json({ data: history })
      }
      case 'recent': {
        const sessions = await AnalyticsService.getRecentSessions(user.id, limit)
        return NextResponse.json({ data: sessions })
      }
      default:
        return NextResponse.json(
          { error: 'Invalid type parameter. Use: stats, history, or recent' },
          { status: 400 }
        )
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get analytics'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
