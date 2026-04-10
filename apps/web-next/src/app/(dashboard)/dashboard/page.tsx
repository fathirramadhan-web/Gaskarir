'use client'

import Link from 'next/link'
import styles from './dashboard.module.css'

// Mock data — will be replaced with API calls when Supabase is connected
const stats = [
  { label: 'Total Sessions', value: '24', change: '+3 minggu ini', icon: 'video_chat', bg: 'var(--color-primary-container)' },
  { label: 'Avg Score', value: '76', change: '+12% dari bulan lalu', icon: 'analytics', bg: 'var(--color-secondary-container)' },
  { label: 'Current Streak', value: '5', change: '🔥 Hari Berturut-turut', icon: 'local_fire_department', bg: 'var(--color-tertiary-container)' },
  { label: 'Progress', value: '+18%', change: 'Trend naik sejak minggu lalu', icon: 'trending_up', bg: 'var(--color-green)' },
]

const chartScores = [65, 72, 68, 75, 70, 82, 78, 85, 80, 88, 76, 90]
const maxScore = Math.max(...chartScores)

const sessions = [
  { id: 1, title: 'Software Engineer', company: 'Tokopedia', industry: 'Teknologi', date: '10 Apr 2024', status: 'completed', score: 85 },
  { id: 2, title: 'Data Analyst', company: 'Bank Mandiri', industry: 'Keuangan', date: '9 Apr 2024', status: 'completed', score: 72 },
  { id: 3, title: 'UX Designer', company: 'Gojek', industry: 'Kreatif', date: '8 Apr 2024', status: 'completed', score: 78 },
  { id: 4, title: 'Product Manager', company: 'Shopee', industry: 'Teknologi', date: '7 Apr 2024', status: 'in_progress', score: 0 },
  { id: 5, title: 'Perawat ICU', company: 'RS Siloam', industry: 'Kesehatan', date: '6 Apr 2024', status: 'completed', score: 68 },
]

const dotColors = ['var(--color-primary-container)', 'var(--color-secondary-container)', 'var(--color-tertiary-container)', 'var(--color-green)', 'var(--color-error-container)']

function getScoreColor(score: number) {
  if (score >= 80) return 'var(--color-green)'
  if (score >= 60) return 'var(--color-secondary-container)'
  return 'var(--color-error-container)'
}

export default function DashboardPage() {
  const avgScore = 76

  return (
    <div className={styles.container}>
      {/* ─── Header ─── */}
      <div className={styles.header}>
        <div>
          <h2 className={styles.greeting}>Halo, User 👋</h2>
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
        {stats.map((stat) => (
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
        {/* Chart Panel */}
        <div className={styles.chartPanel}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Skor Trend (12 Sesi Terakhir)</h3>
            <span className={styles.chartBadge}>Monthly</span>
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

        {/* Avg Score Panel */}
        <div className={styles.scorePanel}>
          <div className={styles.scoreRing}>
            <span className={styles.scoreValue}>{avgScore}</span>
          </div>
          <div>
            <p className={styles.scoreTitle}>Skor Rata-Rata</p>
            <p className={styles.scoreSub}>Berdasarkan 24 sesi interview</p>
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
                      <span className={styles.tdBold}>{s.title}</span>
                    </div>
                  </td>
                  <td className={styles.td}>{s.company}</td>
                  <td className={styles.td}>{s.industry}</td>
                  <td className={styles.td}>{s.date}</td>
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
    </div>
  )
}
