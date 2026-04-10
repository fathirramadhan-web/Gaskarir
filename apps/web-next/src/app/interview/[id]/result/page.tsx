'use client'

import Link from 'next/link'
import styles from './result.module.css'

// Mock data — will be replaced with API calls
const result = {
  overallScore: 76,
  star: [
    { letter: 'S', label: 'Situation', score: 82, bg: 'var(--color-primary-container)' },
    { letter: 'T', label: 'Task', score: 70, bg: 'var(--color-secondary-container)' },
    { letter: 'A', label: 'Action', score: 78, bg: 'var(--color-tertiary-container)' },
    { letter: 'R', label: 'Result', score: 74, bg: 'var(--color-green)' },
  ],
  skills: [
    { name: 'Komunikasi', score: 81, color: 'var(--color-primary-container)' },
    { name: 'Problem Solving', score: 73, color: 'var(--color-secondary-container)' },
    { name: 'Leadership', score: 69, color: 'var(--color-tertiary-container)' },
    { name: 'Adaptasi', score: 78, color: 'var(--color-green)' },
  ],
  speech: {
    fillerWords: { level: 'Medium', color: 'var(--color-secondary-container)' },
    pacing: { level: 'Optimal', color: 'var(--color-green)' },
  },
  summary: 'Kandidat menunjukkan performa cukup baik dalam sesi wawancara ini. Struktur jawaban menggunakan metode STAR perlu diperkuat, terutama pada bagian Task dan Result.',
  feedback: [
    { priority: 1, title: 'Perkuat Struktur STAR', desc: 'Pastikan setiap jawaban memiliki Situation, Task, Action, dan Result yang jelas dan terukur.', category: 'structure' },
    { priority: 2, title: 'Kurangi Kata Pengisi', desc: 'Latihan jeda 2 detik daripada menggunakan kata "um" atau "eh" saat berpikir.', category: 'communication' },
    { priority: 3, title: 'Jelaskan Dampak Konkret', desc: 'Sertakan angka atau metrik konkret untuk menunjukkan dampak dari tindakan yang kamu ambil.', category: 'content' },
  ],
}

const priorityColors = ['var(--color-error-container)', 'var(--color-secondary-container)', 'var(--color-tertiary-container)']

export default function InterviewResultPage() {
  return (
    <div className={styles.page}>
      {/* ─── Top Bar ─── */}
      <nav className={styles.topBar}>
        <span className={styles.brand}>LATVIEW</span>
        <Link href="/dashboard" className={styles.backBtn}>
          <span className="material-symbols-outlined">arrow_back</span>
          Dashboard
        </Link>
      </nav>

      <div className={styles.container}>
        {/* ─── Score Hero ─── */}
        <div className={styles.scoreHero}>
          <div className={styles.scoreCircle}>
            <span className={styles.scoreNumber}>{result.overallScore}</span>
            <span className={styles.scoreMax}>/100</span>
          </div>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Hasil Wawancara</h1>
            <p className={styles.heroSub}>Software Engineer • Tokopedia • 10 Apr 2024</p>
            <p className={styles.summaryText}>{result.summary}</p>
          </div>
        </div>

        {/* ─── STAR Analysis ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">star</span>
          Analisis STAR
        </h2>
        <div className={styles.starGrid}>
          {result.star.map((s) => (
            <div key={s.letter} className={styles.starCard} style={{ background: s.bg }}>
              <p className={styles.starLetter}>{s.letter}</p>
              <p className={styles.starLabel}>{s.label}</p>
              <p className={styles.starScore}>{s.score}</p>
            </div>
          ))}
        </div>

        {/* ─── Skill Bars ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">radar</span>
          Skill Radar
        </h2>
        <div className={styles.skillsPanel}>
          {result.skills.map((skill) => (
            <div key={skill.name} className={styles.skillRow}>
              <span className={styles.skillName}>{skill.name}</span>
              <div className={styles.skillBarTrack}>
                <div className={styles.skillBarFill} style={{ width: `${skill.score}%`, background: skill.color }} />
                <span className={styles.skillBarValue}>{skill.score}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Speech Analysis ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">record_voice_over</span>
          Analisis Bicara
        </h2>
        <div className={styles.speechGrid}>
          <div className={styles.speechCard} style={{ background: result.speech.fillerWords.color }}>
            <div className={styles.speechIcon} style={{ background: '#fff' }}>
              <span className="material-symbols-outlined">hearing</span>
            </div>
            <div>
              <p className={styles.speechLabel}>Kata Pengisi</p>
              <p className={styles.speechValue}>{result.speech.fillerWords.level}</p>
            </div>
          </div>
          <div className={styles.speechCard} style={{ background: result.speech.pacing.color }}>
            <div className={styles.speechIcon} style={{ background: '#fff' }}>
              <span className="material-symbols-outlined">speed</span>
            </div>
            <div>
              <p className={styles.speechLabel}>Kecepatan Bicara</p>
              <p className={styles.speechValue}>{result.speech.pacing.level}</p>
            </div>
          </div>
        </div>

        {/* ─── Feedback ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">tips_and_updates</span>
          Saran Peningkatan
        </h2>
        <div className={styles.feedbackList}>
          {result.feedback.map((fb, i) => (
            <div key={fb.priority} className={styles.feedbackCard}>
              <div className={styles.feedbackPriority} style={{ background: priorityColors[i] }}>
                {fb.priority}
              </div>
              <div className={styles.feedbackContent}>
                <h4 className={styles.feedbackTitle}>{fb.title}</h4>
                <p className={styles.feedbackDesc}>{fb.desc}</p>
                <span className={styles.feedbackCategory}>{fb.category}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Actions ─── */}
        <div className={styles.actions}>
          <Link href="/interview/setup" className={styles.actionPrimary}>
            Latihan Lagi →
          </Link>
          <Link href="/dashboard" className={styles.actionSecondary}>
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
