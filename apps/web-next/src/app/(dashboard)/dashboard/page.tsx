'use client'

import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { useDashboardStats, useScoreHistory } from '@/hooks/use-api'
import styles from './dashboard.module.css'

function getScoreColor(score: number) {
  if (score >= 80) return 'var(--color-green)'
  if (score >= 60) return 'var(--color-secondary-container)'
  return 'var(--color-error-container)'
}



export default function DashboardPage() {
  const { profile } = useAuth()
  const { data: apiStats } = useDashboardStats()
  const { data: apiHistory } = useScoreHistory(12)

  // Use API data if available, otherwise use initial zeroed state
  const stats = apiStats || {
    totalSessions: 0,
    averageScore: 0,
    currentStreak: 0,
    progressPercentage: 0,
    recentScores: [],
  }
  
  const chartScores = apiHistory
    ? apiHistory.map((r) => r.overall_score)
    : stats.recentScores

  const maxScore = Math.max(...chartScores, 100)
  const userName = profile?.full_name || profile?.email?.split('@')[0] || 'User'

  const statCards = [
    { label: 'Total Sessions', value: stats.totalSessions.toString(), change: `Aktif sesi ini`, icon: 'video_chat', bg: 'var(--color-primary-container)' },
    { label: 'Avg Score', value: stats.averageScore.toString(), change: `Rata-rata keseluruhan`, icon: 'analytics', bg: 'var(--color-secondary-container)' },
    { label: 'Current Streak', value: stats.currentStreak.toString(), change: '🔥 Hari Berturut-turut', icon: 'local_fire_department', bg: 'var(--color-tertiary-container)' },
    { label: 'Progress', value: `${stats.progressPercentage >= 0 ? '+' : ''}${stats.progressPercentage}%`, change: 'Trend vs periode sebelumnya', icon: 'trending_up', bg: 'var(--color-green)' },
  ]

  return (
    <div className={styles.container}>
      {/* ─── Header ─── */}
      <div className={styles.header}>
        <div className={styles.headerIntro}>
          <h2 className={styles.greeting}>Halo, {userName} 👋</h2>
          <p className={styles.greetingSub}>Yuk, latihan wawancara hari ini!</p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/interview/setup" className={styles.actionBtnPrimary}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.125rem' }}>add</span>
            Sesi Baru
          </Link>
          <button className={styles.actionBtnSecondary}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.125rem' }}>download</span>
            Ekspor
          </button>
        </div>
      </div>

      {/* ─── Stats Grid ─── */}
      <div className={styles.statsGrid}>
        {statCards.map((stat) => (
          <div key={stat.label} className={styles.statCard} style={{ background: stat.bg }}>
            <div className={styles.statTopRow}>
              <span className={styles.statLabel}>{stat.label}</span>
              <div className={styles.statIconBg} style={{ background: '#fff' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.125rem' }}>{stat.icon}</span>
              </div>
            </div>
            <p className={styles.statValue}>{stat.value}</p>
            <p className={styles.statChange}>{stat.change}</p>
          </div>
        ))}
      </div>

      {/* ─── Chart + Score ─── */}
      <div className={styles.contentGrid}>
        <div className={styles.chartPanel}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Skor Trend ({chartScores.length} Sesi Terakhir)</h3>
            <span className={styles.chartBadge}>Recent</span>
          </div>
          <div className={styles.chartBody}>
            {chartScores.map((score, i) => (
              <div
                key={i}
                className={styles.chartBar}
                style={{
                  height: `${(score / maxScore) * 100}%`,
                  background: getScoreColor(score),
                }}
                title={`Sesi ${i + 1}: ${score}`}
              />
            ))}
          </div>
        </div>

        <div className={styles.scorePanel}>
          <div className={styles.scoreRing}>
            <span className={styles.scoreValue}>{stats.averageScore}</span>
          </div>
          <div className={styles.scoreCopy}>
            <p className={styles.scoreTitle}>Skor Rata-Rata</p>
            <p className={styles.scoreSub}>Berdasarkan {stats.totalSessions} sesi interview</p>
          </div>
        </div>
      </div>


    </div>
  )
}
