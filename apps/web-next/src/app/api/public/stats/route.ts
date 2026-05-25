import { NextResponse } from 'next/server'
import { AnalyticsService } from '@/services/analytics.service'

export async function GET() {
  try {
    const stats = await AnalyticsService.getGlobalStats()
    return NextResponse.json({ data: stats })
  } catch (error: unknown) {
    console.error('[API Error] Failed to get global stats:', error)
    return NextResponse.json({ error: 'Oops! Ada yang nyangkut nih pas ngambil data statistik, coba tap lagi nanti ya. ✌️' }, { status: 500 })
  }
}
