import { NextResponse } from 'next/server'
import { AnalyticsService } from '@/services/analytics.service'

export async function GET() {
  try {
    const stats = await AnalyticsService.getGlobalStats()
    return NextResponse.json({ data: stats })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get global stats'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
