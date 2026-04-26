'use client'

import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { useDashboardStats } from '@/hooks/use-api'
import styles from './dashboard.module.css'

export default function DashboardPage() {
  const { profile, loading: authLoading } = useAuth()
  const { data: apiStats, loading: statsLoading } = useDashboardStats()

  const stats = apiStats || {
    totalSessions: 0,
    averageScore: 0,
    currentStreak: 0,
  }

  const userName = profile?.full_name || profile?.email?.split('@')[0] || 'User'

  const statCards = [
    { label: 'Total Sesi', value: stats.totalSessions, sub: 'Sesi terselesaikan', icon: 'video_chat', bg: 'var(--color-tertiary-container)' },
    { label: 'Skor Rata-rata', value: stats.averageScore, sub: 'Berdasarkan penilaian AI', icon: 'analytics', bg: 'var(--color-secondary-container)' },
    { label: 'Streak Aktif', value: stats.currentStreak, sub: 'Hari berturut-turut', icon: 'local_fire_department', bg: 'var(--color-green)' },
  ]

  return (
    <div className={styles.container}>
      {/* ─── Hero Section ─── */}
      <section className={styles.hero}>
        <h1 className={styles.greeting}>
          Halo, {authLoading ? <span className={styles.skeleton} style={{ display: 'inline-block', width: '200px' }}>User</span> : userName}!
        </h1>
        <p className={styles.greetingSub}>
          Siap untuk mengasah kemampuan wawancaramu hari ini? Mulai sesi simulasi AI dan tingkatkan peluang karirmu.
        </p>
        <div className={styles.ctaWrapper}>
          <Link href="/interview/setup" className={styles.actionBtnPrimary}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.75rem' }}>play_arrow</span>
            Mulai Interview
          </Link>
        </div>
      </section>

      {/* ─── Quick Stats Section ─── */}
      <section className={styles.statsSection}>
        <h2 className={styles.sectionTitle}>Ringkasan Performa</h2>
        <div className={styles.statsGrid}>
          {statCards.map((stat) => (
            <div key={stat.label} className={styles.statCard} style={{ backgroundColor: stat.bg }}>
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>{stat.label}</span>
                <div className={styles.statIcon}>
                  <span className="material-symbols-outlined">{stat.icon}</span>
                </div>
              </div>
              <div className={`${styles.statValue} ${statsLoading ? styles.skeleton : ''}`}>
                {statsLoading ? '00' : stat.value}
              </div>
              <div className={styles.statSub}>{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
