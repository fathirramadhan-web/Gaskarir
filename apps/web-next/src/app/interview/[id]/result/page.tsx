'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useResult, useInterview } from '@/hooks/use-api'
import styles from './result.module.css'



const priorityColors = ['var(--color-error-container)', 'var(--color-secondary-container)', 'var(--color-tertiary-container)', 'var(--color-green)']

function getLevelLabel(level: string) {
  switch (level) {
    case 'low': return 'Rendah'
    case 'medium': return 'Sedang'
    case 'high': return 'Tinggi'
    case 'slow': return 'Lambat'
    case 'optimal': return 'Optimal'
    case 'fast': return 'Cepat'
    default: return level
  }
}

function getLevelColor(level: string) {
  switch (level) {
    case 'low': return 'var(--color-green)'
    case 'medium': return 'var(--color-secondary-container)'
    case 'high': return 'var(--color-error-container)'
    case 'slow': return 'var(--color-tertiary-container)'
    case 'optimal': return 'var(--color-green)'
    case 'fast': return 'var(--color-secondary-container)'
    default: return 'var(--surface-container)'
  }
}

export default function InterviewResultPage() {
  const params = useParams()
  const id = params.id as string

  const { data: apiResult, loading: resultLoading } = useResult(id)
  const { data: interview } = useInterview(id)

  if (resultLoading) {
    return (
      <div className={styles.page}>
        <nav className={styles.topBar}>
          <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Image src="/latview-logo.png" alt="Latview Logo" width={32} height={32} style={{ border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }} />
            LATVIEW
          </div>
          <Link href="/dashboard" className={styles.backBtn}>
            <span className="material-symbols-outlined">arrow_back</span>
            Dashboard
          </Link>
        </nav>
        <div className={styles.container}>
          <div className={styles.scoreHero}>
            <div className={styles.heroContent}>
              <h1 className={styles.heroTitle}>Memuat Hasil...</h1>
              <p className={styles.heroSub}>Mohon tunggu sebentar.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!apiResult) {
    return (
      <div className={styles.page}>
        <nav className={styles.topBar}>
          <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Image src="/latview-logo.png" alt="Latview Logo" width={32} height={32} style={{ border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }} />
            LATVIEW
          </div>
          <Link href="/dashboard" className={styles.backBtn}>
            <span className="material-symbols-outlined">arrow_back</span>
            Dashboard
          </Link>
        </nav>
        <div className={styles.container}>
          <div className={styles.scoreHero}>
            <div className={styles.heroContent}>
              <h1 className={styles.heroTitle}>Hasil Tidak Ditemukan</h1>
              <p className={styles.heroSub}>Tidak dapat memuat hasil wawancara.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const result = apiResult

  // Skenario Kompatibilitas Mundur (Backward Compatibility)
  // Untuk hasil wawancara lama, contoh jawaban tersimpan di feedback_items dengan category 'example'
  const legacyExamples = result.feedback_items?.filter((f: any) => f.category === 'example') || []
  const mappedLegacyReviews = legacyExamples.map((ex: any) => {
    // Membongkar format string lama: "Ringkasan Jawaban Anda:\n{ans}\n\nContoh Jawaban Terbaik:\n{ex}"
    const parts = ex.description?.split('\n\nContoh Jawaban Terbaik:\n') || []
    const userSummary = parts[0]?.replace('Ringkasan Jawaban Anda:\n', '') || ''
    const aiExample = parts[1] || ex.description

    return {
      id: ex.id,
      question_text: ex.title,
      user_answer_summary: userSummary,
      example_answer: aiExample
    }
  })

  // Menggabungkan data baru dari database relasi (jika ada) ++ data legacy
  const questionReviews = [...(result.question_reviews || []), ...mappedLegacyReviews]
  const pureFeedback = result.feedback_items?.filter((f: any) => f.category !== 'example') || []

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--color-green)'
    if (score >= 60) return 'var(--color-secondary-container)'
    return 'var(--color-error-container)'
  }

  const scoreColor = getScoreColor(result.overall_score)

  const star = [
    { letter: 'S', label: 'Situation', score: result.situation_score, bg: 'var(--color-primary-container)' },
    { letter: 'T', label: 'Task', score: result.task_score, bg: 'var(--color-secondary-container)' },
    { letter: 'A', label: 'Action', score: result.action_score, bg: 'var(--color-tertiary-container)' },
    { letter: 'R', label: 'Result', score: result.result_score, bg: 'var(--color-green)' },
  ]

  const skills = [
    { name: 'Komunikasi', score: result.communication_score, color: 'var(--color-primary-container)' },
    { name: 'Problem Solving', score: result.problem_solving_score, color: 'var(--color-secondary-container)' },
    { name: 'Leadership', score: result.leadership_score, color: 'var(--color-tertiary-container)' },
    { name: 'Adaptasi', score: result.adaptability_score, color: 'var(--color-green)' },
  ]

  const subtitle = interview
    ? `${interview.job_title}${interview.company_name ? ' • ' + interview.company_name : ''}`
    : ''

  return (
    <div className={styles.page}>
      {/* ─── Top Bar ─── */}
      <nav className={styles.topBar}>
        <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Image src="/latview-logo.png" alt="Latview Logo" width={32} height={32} style={{ border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }} />
          LATVIEW
        </div>
        <Link href="/dashboard" className={styles.backBtn}>
          <span className="material-symbols-outlined">arrow_back</span>
          Dashboard
        </Link>
      </nav>

      <div className={styles.container}>
        {/* ─── Score Hero ─── */}
        <div className={styles.scoreHero}>
          <div 
            className={styles.scoreCircle} 
            style={{ 
              borderColor: scoreColor, 
              boxShadow: `0 0 20px ${scoreColor}30`,
              background: '#fff'
            }}
          >
            <span className={styles.scoreNumber} style={{ color: scoreColor }}>{result.overall_score}</span>
            <span className={styles.scoreMax}>/100</span>
          </div>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Hasil Wawancara</h1>
            <p className={styles.heroSub}>{subtitle}</p>
            <p className={styles.summaryText} style={{ borderLeftColor: scoreColor }}>
              {result.ai_summary || 'Analisis akan tersedia setelah AI memproses jawaban Anda.'}
            </p>
          </div>
        </div>

        {/* ─── STAR Analysis ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">star</span>
          Analisis STAR
        </h2>
        <div className={styles.starGrid}>
          {star.map((s) => (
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
          {skills.map((skill) => (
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
          <div className={styles.speechCard} style={{ background: getLevelColor(result.filler_words_level) }}>
            <div className={styles.speechIcon} style={{ background: '#fff' }}>
              <span className="material-symbols-outlined">hearing</span>
            </div>
            <div>
              <p className={styles.speechLabel}>Kata Pengisi</p>
              <p className={styles.speechValue}>{getLevelLabel(result.filler_words_level)}</p>
            </div>
          </div>
          <div className={styles.speechCard} style={{ background: getLevelColor(result.pacing_level) }}>
            <div className={styles.speechIcon} style={{ background: '#fff' }}>
              <span className="material-symbols-outlined">speed</span>
            </div>
            <div>
              <p className={styles.speechLabel}>Kecepatan Bicara</p>
              <p className={styles.speechValue}>{getLevelLabel(result.pacing_level)}</p>
            </div>
          </div>
        </div>

        {/* ─── Question Reviews ─── */}
        {questionReviews.length > 0 && (
          <>
            <h2 className={styles.sectionTitle}>
              <span className="material-symbols-outlined">lightbulb</span>
              Review Pertanyaan Wawancara
            </h2>
            <div className={styles.exampleList}>
              {questionReviews.map((review: any, i: number) => (
                <div key={review.id} className={styles.exampleCard}>
                  <div className={styles.exampleHeader}>
                    <div className={styles.exampleNumber}>Q{i + 1}</div>
                    <h4 className={styles.exampleQuestion}>{review.question_text}</h4>
                  </div>
                  <div className={styles.exampleContentSplit}>
                    <div className={styles.exampleUserSide}>
                      <span className={styles.exampleLabel}>Jawaban Anda</span>
                      <p className={styles.exampleText}>{review.user_answer_summary}</p>
                    </div>
                    <div className={styles.exampleAiSide}>
                      <span className={styles.exampleLabelAi}>Contoh Jawaban Terbaik (STAR)</span>
                      <p className={styles.exampleTextAi}>{review.example_answer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ─── Feedback ─── */}
        <h2 className={styles.sectionTitle}>
          <span className="material-symbols-outlined">tips_and_updates</span>
          Saran Peningkatan Khusus
        </h2>
        <div className={styles.feedbackList}>
          {pureFeedback.map((fb: any, i: number) => (
            <div key={fb.id} className={styles.feedbackCard}>
              <div className={styles.feedbackPriority} style={{ background: priorityColors[i % priorityColors.length] }}>
                {fb.priority}
              </div>
              <div className={styles.feedbackContent}>
                <h4 className={styles.feedbackTitle}>{fb.title}</h4>
                <p className={styles.feedbackDesc}>{fb.description}</p>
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
