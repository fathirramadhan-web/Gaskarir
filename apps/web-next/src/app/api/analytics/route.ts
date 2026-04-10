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

    switch (type) {
      case 'stats': {
        const stats = await AnalyticsService.getUserStats(user.id)
        return NextResponse.json({ data: stats })
      }
      case 'history': {
        const limit = parseInt(searchParams.get('limit') || '20')
        const history = await AnalyticsService.getScoreHistory(user.id, limit)
        return NextResponse.json({ data: history })
      }
      case 'recent': {
        const limit = parseInt(searchParams.get('limit') || '10')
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
