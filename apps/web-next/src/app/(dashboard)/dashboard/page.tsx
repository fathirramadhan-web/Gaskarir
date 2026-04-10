'use client'

import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { useDashboardStats, useScoreHistory, useRecentSessions } from '@/hooks/use-api'
import styles from './dashboard.module.css'

function getScoreColor(score: number) {
  if (score >= 80) return 'var(--color-green)'
  if (score >= 60) return 'var(--color-secondary-container)'
  return 'var(--color-error-container)'
}

// Fallback data when Supabase is not connected
const FALLBACK_STATS = {
  totalSessions: 24,
  averageScore: 76,
  currentStreak: 5,
  progressPercentage: 18,
  recentScores: [65, 72, 68, 75, 70, 82, 78, 85, 80, 88, 76, 90],
}

const FALLBACK_SESSIONS = [
  { id: '1', job_title: 'Software Engineer', company_name: 'Tokopedia', industry: 'technology', status: 'completed', created_at: '2024-04-10', score: 85 },
  { id: '2', job_title: 'Data Analyst', company_name: 'Bank Mandiri', industry: 'finance', status: 'completed', created_at: '2024-04-09', score: 72 },
  { id: '3', job_title: 'UX Designer', company_name: 'Gojek', industry: 'creative', status: 'completed', created_at: '2024-04-08', score: 78 },
  { id: '4', job_title: 'Product Manager', company_name: 'Shopee', industry: 'technology', status: 'in_progress', created_at: '2024-04-07', score: 0 },
  { id: '5', job_title: 'Perawat ICU', company_name: 'RS Siloam', industry: 'healthcare', status: 'completed', created_at: '2024-04-06', score: 68 },
]

const dotColors = ['var(--color-primary-container)', 'var(--color-secondary-container)', 'var(--color-tertiary-container)', 'var(--color-green)', 'var(--color-error-container)']

const industryLabels: Record<string, string> = {
  technology: 'Teknologi', finance: 'Keuangan', healthcare: 'Kesehatan',
  education: 'Pendidikan', creative: 'Kreatif', legal: 'Hukum',
  engineering: 'Teknik', marketing: 'Pemasaran', hospitality: 'Perhotelan',
}

export default function DashboardPage() {
  const { profile } = useAuth()
  const { data: apiStats } = useDashboardStats()
  const { data: apiHistory } = useScoreHistory(12)
  const { data: apiSessions } = useRecentSessions(5)

  // Use API data if available, otherwise use fallback
  const stats = apiStats || FALLBACK_STATS
  const chartScores = apiHistory
    ? apiHistory.map((r) => r.overall_score)
    : FALLBACK_STATS.recentScores
  const sessions = apiSessions
    ? apiSessions.map((s) => ({ ...s, score: 0 })) // scores come from separate query
    : FALLBACK_SESSIONS

  const maxScore = Math.max(...chartScores, 1)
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
        <div>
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
          <div>
            <p className={styles.scoreTitle}>Skor Rata-Rata</p>
            <p className={styles.scoreSub}>Berdasarkan {stats.totalSessions} sesi interview</p>
          </div>
        </div>
      </div>

      {/* ─── Session Table ─── */}
      <div className={styles.tablePanel}>
        <div className={styles.tableHeader}>
          <h3 className={styles.chartTitle}>Riwayat Interview</h3>
          <div className={styles.tableTabs}>
            <button className={styles.tableTabActive}>Semua</button>
            <button className={styles.tableTabInactive}>Selesai</button>
            <button className={styles.tableTabInactive}>Proses</button>
          </div>
        </div>

        <div className={styles.tableScrollWrapper}>
          <table className={styles.table}>
            <thead>
              <tr className={styles.thRow}>
                <th className={styles.th}>Posisi</th>
                <th className={styles.th}>Perusahaan</th>
                <th className={styles.th}>Industri</th>
                <th className={styles.th}>Tanggal</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Skor</th>
                <th className={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s, i) => (
                <tr key={s.id}>
                  <td className={styles.td}>
                    <div className={styles.titleCell}>
                      <div className={styles.roleDot} style={{ background: dotColors[i % dotColors.length] }} />
                      <span className={styles.tdBold}>{s.job_title}</span>
                    </div>
                  </td>
                  <td className={styles.td}>{s.company_name || '—'}</td>
                  <td className={styles.td}>{industryLabels[s.industry] || s.industry}</td>
                  <td className={styles.td}>{new Date(s.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className={styles.td}>
                    <span className={s.status === 'completed' ? styles.badgeCompleted : styles.badgeInProgress}>
                      {s.status === 'completed' ? 'Selesai' : 'Progress'}
                    </span>
                  </td>
                  <td className={styles.td}>
                    {s.score > 0 ? (
                      <span className={styles.scorePill} style={{ background: getScoreColor(s.score) }}>
                        {s.score}
                      </span>
                    ) : '—'}
                  </td>
                  <td className={styles.td}>
                    {s.status === 'completed' ? (
                      <Link href={`/interview/${s.id}/result`} className={styles.detailBtn}>Detail</Link>
                    ) : (
                      <Link href={`/interview/${s.id}`} className={styles.detailBtn}>Lanjut</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* ─── Bento style extra section ─── */}
      <div className={styles.bentoGrid}>
        <div className={styles.bentoCardDark}>
          <h4>Mastering<br />Soft Skills</h4>
          <p>Pelajari cara menjawab pertanyaan sulit tentang kepemimpinan, teamwork, dan manajemen konflik — berlaku untuk semua bidang.</p>
          <button className={styles.bentoBtn}>Buka Kursus</button>
        </div>
        <div className={styles.bentoCardLight}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Mock Interview" className={styles.bentoImage} src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtENWJZZTjhyUASH-cLonjM2NOZGvNRGEqXUMSvQFKka067bz9SX0bn3tZqVpBu_Vtb8DYaaFdaUUa3jFLLUGXtTgn8IsMZTHR1kaEmE7sQqB2lZD12wWPbehTV1yhiBoCjozuRfVlXrGb7sfuYC3gxBUS8DUjSlQ9lzGrx18zZArsxDKdvZyUJxqu-ju2RTdXfo07vX7mOramItY4BFWA89IjRN2tiWJUM-nsdN1R555Y85aZ1-ckECwB4ceGzJ2YFFXiVOj49qOg" />
          <div className={styles.bentoCardContent}>
            <span className={styles.liveBadge}>LIVE NOW</span>
            <div>
              <h4>Sesi Komunitas</h4>
              <p>Bergabunglah dengan 42 orang lainnya dalam sesi latihan bareng sore ini.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
