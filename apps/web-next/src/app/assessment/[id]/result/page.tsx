'use client'

import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { use } from 'react'
import { LoadingResult } from '@/components/loading-result'
import { IQ_CATEGORIES, PAPI_CATEGORIES, PAPI_DIMENSIONS } from '@/types'
import styles from '../../assessment.module.css'

// Type definitions for assessment data
interface AssessmentQuestion {
  id: string
  question_text: string
  question_order: number
  question_type?: string
  category?: string
  options?: Array<{ label: string; value: string; score?: number }>
  correct_answer?: string
  explanation?: string
  pair_a?: string
  pair_b?: string
  papi_category_a?: string
  papi_category_b?: string
}

interface AssessmentAnswer {
  id: string
  question_id: string
  user_answer?: string
  selected_pair?: string
  score?: number
  is_correct?: boolean
  duration_seconds?: number
}

function ResultShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.assessmentResultPage}>
      <nav className={styles.resultTopBar}>
        <div className={styles.resultBrand}>
          <Image src="/gaskarir-logo.png" alt="GasKarir Logo" width={48} height={48} className={styles.resultBrandLogo} />
          GasKarir
        </div>
        <Link href="/dashboard" className={styles.resultBackBtn}>
          <span className="material-symbols-outlined">arrow_back</span>
          Dashboard
        </Link>
      </nav>
      {children}
    </div>
  )
}

interface AssessmentResult {
  language?: string | null
  session_type?: string
  status?: string
  company_name?: string | null
  total_score?: number | null
  percentage?: number | null
  iq_score?: number | null
  iq_category?: string | null
  papi_categories?: Record<string, number> | null
  papi_dimensions?: Record<string, unknown> | null
  duration_seconds?: number | null
  questions?: AssessmentQuestion[]
  answers?: AssessmentAnswer[]
  [key: string]: unknown
}

export default function AssessmentResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const perPage = 5

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/assessments/${id}`)
        const json = await res.json()
        setAssessment(json.data)
      } catch (err) {
        console.error('Failed to load result:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <LoadingResult actionHref="/dashboard" />
    )
  }

  if (!assessment) return <ResultShell><div className={styles.emptyState}>Assessment not found.</div></ResultShell>

  const data0: AssessmentResult = assessment
  function sumAnswerDuration(questions: AssessmentQuestion[] = data0.questions || []) {
    const questionIds = new Set(questions.map((q: AssessmentQuestion) => q.id))
    return (data0.answers || []).reduce((total: number, answer: AssessmentAnswer) => {
      return questionIds.has(answer.question_id) ? total + (answer.duration_seconds || 0) : total
    }, 0)
  }

  function getSectionDuration(questions = data0.questions || []) {
    const savedTotal = Number(data0.duration_seconds) || 0
    if (sessionType !== 'unified') return savedTotal || sumAnswerDuration(questions)
    return sumAnswerDuration(questions)
  }

  function getTotalDuration() {
    return Number(data0.duration_seconds) || sumAnswerDuration()
  }

  const lang = assessment.language || 'id'
  const sessionType = assessment.session_type

  function formatDuration(seconds: number) {
    const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0))
    const h = Math.floor(safeSeconds / 3600)
    const m = Math.floor((safeSeconds % 3600) / 60)
    const s = safeSeconds % 60

    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m} ${lang === 'en' ? 'min' : 'menit'} ${s} ${lang === 'en' ? 'sec' : 'dtk'}`
    return `${s} ${lang === 'en' ? 'sec' : 'dtk'}`
  }

  // ─── RENDERERS ──────────────────────────────────────────────
  const renderWorkingPrinciple = () => {
    const answers = assessment.answers || []
    const questions = assessment.session_type === 'unified' 
      ? (assessment.questions || []).filter((q: AssessmentQuestion) => q.category === 'working_principle')

      : (assessment.questions || [])
    const totalPages = Math.ceil(questions.length / perPage)
    const paginatedQuestions = questions.slice((page - 1) * perPage, page * perPage)

    function getScoreClass(score: number) {
      if (score >= 80) return styles.scoreGood
      if (score >= 40) return styles.scoreOkay
      return styles.scoreBad
    }

    return (
      <div className={styles.resultContainer} key="wp-result">
        <div className={styles.resultCard}>
          <div className={styles.resultCardHeader}>
            <div>
              <h1 className={styles.resultTitle}>
                {lang === 'en' ? 'Working Principle Fitness' : 'Kecocokan Prinsip Kerja'}
              </h1>
              <span style={{ color: 'var(--color-on-surface-variant)' }}>
                {lang === 'en' ? `Language: ${lang.toUpperCase()}` : `Bahasa: ${lang === 'id' ? 'Indonesia' : 'English'}`}
              </span>
            </div>
            <div className={styles.resultMeta}>
              <div className={styles.resultBadge} style={{ background: 'var(--surface-container)' }}>
                <span className={styles.resultBadgeLabel}>{lang === 'en' ? 'Time' : 'Waktu'}</span>
                {formatDuration(getSectionDuration(questions))}
              </div>
              <div className={styles.resultBadge} style={{ background: 'var(--color-green)' }}>
                {Number(assessment.total_score) || 0}/{Number(assessment.max_score) || (questions.length * 100) || 1200}
              </div>
              <div className={styles.resultBadge} style={{ background: 'var(--color-secondary-container)' }}>
                {assessment.percentage || 0}%
              </div>
            </div>
          </div>

          <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ overflowX: 'auto', width: '100%', border: '4px solid #000', boxShadow: 'var(--neo-shadow-sm)' }}>
              <table className={styles.scoreTable} style={{ border: 'none', boxShadow: 'none' }}>
                <thead>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center' }}>#</th>
                    <th style={{ textAlign: 'left' }}>{lang === 'en' ? 'Assessment Type' : 'Tipe Penilaian'}</th>
                    <th style={{ textAlign: 'center' }}>{lang === 'en' ? 'Score' : 'Skor'}</th>
                    <th style={{ textAlign: 'right' }}>{lang === 'en' ? 'Duration' : 'Durasi'}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedQuestions.map((q: AssessmentQuestion, i: number) => {
                    const answer = answers.find((a: AssessmentAnswer) => a.question_id === q.id)
                    const score = answer?.score || 0
                    const idx = (page - 1) * perPage + i + 1
                    return (
                      <tr key={q.id}>
                        <td style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, textAlign: 'center' }}>{idx}</td>
                        <td style={{ fontWeight: 600 }}>{lang === 'en' ? 'Working Principle' : 'Prinsip Kerja'}</td>
                        <td className={getScoreClass(score)} style={{ textAlign: 'center', fontSize: '1.1rem' }}>{score} <span style={{ color: '#000', fontWeight: 500, fontSize: '0.9rem' }}>/ 100</span></td>
                        <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{answer?.duration_seconds ? formatDuration(answer.duration_seconds) : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className={styles.pagination}>
                <button className={styles.pageBtn} onClick={() => setPage(1)} disabled={page === 1}>«</button>
                <button className={styles.pageBtn} onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    className={page === i + 1 ? styles.pageBtnActive : styles.pageBtn}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button className={styles.pageBtn} onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>›</button>
                <button className={styles.pageBtn} onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
              </div>
            )}
          </div>
        </div>
        
        {sessionType !== 'unified' && (
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
            <Link href={`/assessment/${id}/review`} className={styles.reviewBtn}>
              {lang === 'en' ? 'View Answers & Explanations' : 'Lihat Jawaban & Pembahasan'}
            </Link>
          </div>
        )}
      </div>
    )
  }

  const renderCognitiveIQ = () => {
    const iqScore = assessment.iq_score || 100
    const iqCategory = assessment.iq_category || 'Average'
    const iqQuestions = assessment.session_type === 'unified' 
      ? (assessment.questions || []).filter((q: AssessmentQuestion) => q.category === 'cognitive_iq')
      : (assessment.questions || [])
    
    const iqAnswers = assessment.answers?.filter((a: AssessmentAnswer) => iqQuestions.some((q: AssessmentQuestion) => q.id === a.question_id)) || []
    const correctCount = assessment.session_type === 'unified' 
      ? iqAnswers.filter((a: AssessmentAnswer) => a.is_correct).length 
      : (assessment.total_score || 0)

    const categoryInfo = IQ_CATEGORIES.find(c => iqScore >= c.min && iqScore <= c.max)

    const iqDescriptions: Record<string, { en: string; id: string; bullets: string[] }> = {
      'Genius': {
        en: 'Exceptional intellectual abilities that exceed 99.6% of the population.',
        id: 'Kemampuan intelektual luar biasa yang melampaui 99.6% populasi.',
        bullets: ['Extraordinary cognitive abilities', 'Exceptional abstract reasoning', 'Rare intellectual capacity'],
      },
      'Very Superior': {
        en: 'Remarkable cognitive abilities with exceptional problem-solving skills.',
        id: 'Kemampuan kognitif luar biasa dengan keterampilan pemecahan masalah yang istimewa.',
        bullets: ['Exceptional cognitive abilities', 'Remarkable problem-solving skills', 'Well above average achievements'],
      },
      'Superior': {
        en: 'Above average cognitive abilities with strong analytical thinking.',
        id: 'Kemampuan kognitif di atas rata-rata dengan pemikiran analitis yang kuat.',
        bullets: ['Strong analytical thinking', 'Excellent learning capacity', 'Quick information processing'],
      },
      'Above Average': {
        en: 'Solid cognitive abilities that surpass the general population.',
        id: 'Kemampuan kognitif solid yang melampaui populasi umum.',
        bullets: ['Good problem-solving ability', 'Effective learning strategies', 'Above average reasoning'],
      },
      'Average': {
        en: 'Standard cognitive abilities representative of the general population.',
        id: 'Kemampuan kognitif standar yang representatif terhadap populasi umum.',
        bullets: ['Normal cognitive functioning', 'Adequate problem-solving', 'Standard learning capacity'],
      },
      'Below Average': {
        en: 'Cognitive abilities slightly below the population average.',
        id: 'Kemampuan kognitif sedikit di bawah rata-rata populasi.',
        bullets: ['May benefit from structured learning', 'Can improve with practice', 'Focus on strengths'],
      },
      'Low': {
        en: 'Cognitive abilities below the average range.',
        id: 'Kemampuan kognitif di bawah kisaran rata-rata.',
        bullets: ['Structured support recommended', 'Step-by-step learning approach', 'Focus on practical skills'],
      },
      'Intellectually Deficient': {
        en: 'Significant cognitive challenges requiring professional support.',
        id: 'Tantangan kognitif signifikan yang memerlukan dukungan profesional.',
        bullets: ['Professional evaluation recommended', 'Individualized support needed', 'Focus on daily living skills'],
      },
    }

    const desc = iqDescriptions[iqCategory] || iqDescriptions['Average']

    return (
      <div className={styles.resultContainer} key="iq-result">
        <div className={styles.resultCard}>
          <div className={styles.resultCardHeader}>
            <div>
              <h1 className={styles.resultTitle}>
                {lang === 'en' ? 'W-Cognitive IQ Ability Test' : 'Tes Kemampuan IQ Kognitif'}
              </h1>
              <span style={{ color: 'var(--color-on-surface-variant)' }}>
                {lang === 'en' ? `Language: ${lang.toUpperCase()}` : `Bahasa: ${lang === 'id' ? 'Indonesia' : 'English'}`}
              </span>
            </div>
            <div className={styles.resultMeta}>
              <div className={styles.resultBadge} style={{ background: 'var(--surface-container)' }}>
                <span className={styles.resultBadgeLabel}>{lang === 'en' ? 'Time' : 'Waktu'}</span>
                {formatDuration(getSectionDuration(iqQuestions))}
              </div>
              <div className={styles.resultBadge} style={{ background: categoryInfo?.color || '#22C55E', color: '#fff' }}>
                {iqScore} IQ
              </div>
            </div>
          </div>

          <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div className={styles.bellCurveWrapper} style={{ border: 'none', boxShadow: 'none', padding: '0', background: 'transparent' }}>
              <h2 className={styles.sectionTitle} style={{ alignSelf: 'flex-start' }}>
                {lang === 'en' ? 'IQ Distribution' : 'Distribusi IQ'}
              </h2>
              <svg className={styles.bellCurve} viewBox="0 0 700 280" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="bellGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF3366" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#FF3366" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path d="M 220 200 Q 220 60 350 40 Q 480 60 480 200 Z" fill="url(#bellGrad)" stroke="none" />
                <path d="M 50 200 Q 100 198 150 190 Q 200 170 250 120 Q 300 60 350 40 Q 400 60 450 120 Q 500 170 550 190 Q 600 198 650 200"
                  fill="none" stroke="#000" strokeWidth="4" />
                <line x1="30" y1="200" x2="670" y2="200" stroke="#000" strokeWidth="3" />
                {[
                  { x: 80, label: '50', sublabel: 'ID' },
                  { x: 150, label: '70', sublabel: 'Low' },
                  { x: 220, label: '85', sublabel: 'Below' },
                  { x: 310, label: '100', sublabel: 'Avg' },
                  { x: 400, label: '115', sublabel: 'Above' },
                  { x: 480, label: '120', sublabel: 'Sup' },
                  { x: 550, label: '130', sublabel: 'VSup' },
                  { x: 620, label: '145', sublabel: 'Gen' },
                ].map(m => (
                  <g key={m.label}>
                    <line x1={m.x} y1="195" x2={m.x} y2="210" stroke="#000" strokeWidth="2" />
                    <text x={m.x} y="225" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="Space Grotesk">{m.label}</text>
                    <text x={m.x} y="242" textAnchor="middle" fontSize="10" fill="#666" fontFamily="Manrope">{m.sublabel}</text>
                  </g>
                ))}
                {(() => {
                  const x = Math.min(650, Math.max(50, 50 + ((iqScore - 50) / 100) * 600))
                  const bellY = 200 - 160 * Math.exp(-0.5 * Math.pow((iqScore - 100) / 15, 2))
                  return (
                    <g>
                      <line x1={x} y1={bellY} x2={x} y2="200" stroke={categoryInfo?.color || '#FF3366'} strokeWidth="3" strokeDasharray="5,3" />
                      <circle cx={x} cy={bellY} r="10" fill={categoryInfo?.color || '#FF3366'} stroke="#000" strokeWidth="3" />
                      <text x={x} y={bellY - 18} textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="Space Grotesk" fill={categoryInfo?.color || '#FF3366'}>
                        {iqScore}
                      </text>
                    </g>
                  )
                })()}
                <text x="350" y="130" textAnchor="middle" fontSize="11" fill="#666" fontFamily="Manrope">68% of people</text>
                <text x="350" y="145" textAnchor="middle" fontSize="11" fill="#666" fontFamily="Manrope">fall within this range</text>
              </svg>

              <table className={styles.scoreTable} style={{ maxWidth: '400px', width: '100%' }}>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 700 }}>{lang === 'en' ? 'Correct Answers' : 'Jawaban Benar'}</td>
                    <td style={{ fontFamily: 'var(--font-headline)', fontWeight: 900, fontSize: '1.5rem' }}>{correctCount} / {iqQuestions.length}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 700 }}>IQ Equivalent</td>
                    <td style={{ fontFamily: 'var(--font-headline)', fontWeight: 900, fontSize: '1.5rem', color: categoryInfo?.color }}>{iqScore}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 700 }}>{lang === 'en' ? 'Category' : 'Kategori'}</td>
                    <td>
                      <span style={{ padding: '4px 12px', background: categoryInfo?.color || '#ccc', color: '#fff', fontWeight: 800, border: '2px solid #000' }}>
                        {iqCategory}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className={styles.iqDescription}>
                <div className={styles.iqCategory} style={{ color: categoryInfo?.color }}>
                  {iqCategory} (IQ {categoryInfo?.min}–{categoryInfo?.max})
                </div>
                <p style={{ marginTop: 12 }}>{lang === 'en' ? desc.en : desc.id}</p>
                <ul style={{ marginTop: 12, paddingLeft: 20, listStyleType: 'disc' }}>
                  {desc.bullets.map((b, i) => <li key={i} style={{ marginBottom: 4 }}>{b}</li>)}
                </ul>
              </div>
              <div className={styles.iqDescription} style={{ background: 'var(--color-secondary-container)', opacity: 0.9 }}>
                <strong>{lang === 'en' ? 'Important Note:' : 'Catatan Penting:'}</strong>{' '}
                {lang === 'en'
                  ? 'IQ is just one measure of cognitive ability and does not define your full potential. Many factors contribute to success, including emotional intelligence, creativity, motivation, and perseverance.'
                  : 'IQ hanyalah satu ukuran kemampuan kognitif dan tidak menentukan potensi penuh Anda. Banyak faktor yang berkontribusi pada kesuksesan, termasuk kecerdasan emosional, kreativitas, motivasi, dan ketekunan.'}
              </div>
            </div>
          </div>
        </div>

        {sessionType !== 'unified' && (
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
            <Link href={`/assessment/${id}/review`} className={styles.reviewBtn}>
              {lang === 'en' ? 'View Answers & Explanations' : 'Lihat Jawaban & Pembahasan'}
            </Link>
          </div>
        )}
      </div>
    )
  }

  const getPapiDescription = (code: string, score: number, lang: string) => {
    const level = score <= 3 ? 'low' : score <= 6 ? 'medium' : 'high';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const descriptions: Record<string, any> = {
      'N': { low: { id: 'Kurang terdorong untuk menyelesaikan tugas yang dimulai.', en: 'Less driven to complete started tasks.' }, medium: { id: 'Cukup bertanggung jawab dalam bekerja. Menjaga konsistensi penyelesaian tugas.', en: 'Quite responsible at work. Maintains consistency in task completion.' }, high: { id: 'Sangat terdorong untuk menyelesaikan tugas hingga tuntas tanpa henti.', en: 'Highly driven to complete tasks thoroughly without stopping.' } },
      'G': { low: { id: 'Cenderung menghindari beban kerja berat atau keras.', en: 'Tends to avoid heavy or hard workloads.' }, medium: { id: 'Kemauan tinggi untuk bekerja keras. Menunjukkan dedikasi dan ketekunan yang konsisten dalam mencapai tujuan kerja.', en: 'High willingness to work hard. Shows dedication and consistent perseverance in achieving work goals.' }, high: { id: 'Pekerja keras yang sangat intens, seringkali mengutamakan pekerjaan di atas segalanya.', en: 'Very intense hard worker, often prioritizing work above everything else.' } },
      'A': { low: { id: 'Kurang memiliki dorongan untuk mencapai prestasi tinggi.', en: 'Lacks the drive to achieve high performance.' }, medium: { id: 'Memiliki ambisi yang cukup untuk berprestasi dan sukses.', en: 'Has sufficient ambition to achieve and succeed.' }, high: { id: 'Tujuan jelas dengan ambisi tinggi dan kebutuhan akan kesuksesan. Secara konsisten berusaha untuk mencapai keunggulan dan prestasi.', en: 'Clear goals with high ambition and a need for success. Consistently strives for excellence and achievement.' } }
    };
    if (descriptions[code]) {
       if (code === 'N' && score >= 6) return lang === 'en' ? descriptions['N'].medium.en : descriptions['N'].medium.id;
       if (code === 'G' && score >= 5) return lang === 'en' ? descriptions['G'].medium.en : descriptions['G'].medium.id;
       if (code === 'A' && score >= 7) return lang === 'en' ? descriptions['A'].high.en : descriptions['A'].high.id;
       if (descriptions[code][level]) return lang === 'en' ? descriptions[code][level].en : descriptions[code][level].id;
    }
    if (level === 'low') return lang === 'en' ? 'Tends to show lower intensity in this specific behavioral trait.' : 'Cenderung menunjukkan intensitas yang lebih rendah pada sifat perilaku ini.';
    if (level === 'medium') return lang === 'en' ? 'Shows an average and balanced approach to this behavioral trait.' : 'Menunjukkan pendekatan yang rata-rata dan seimbang pada sifat perilaku ini.';
    return lang === 'en' ? 'Demonstrates a very strong and dominant tendency in this behavioral trait.' : 'Menunjukkan kecenderungan yang sangat kuat dan dominan pada sifat perilaku ini.';
  }

  const getScaleColors = (code: string, index: number, score: number) => {
    const isSelected = index === score;
    let baseBg = '#fdf2f8'; 
    if (index >= 4 && index <= 6) baseBg = '#fefce8'; 
    if (index >= 7) baseBg = '#f0fdf4'; 
    
    if (code === 'N') {
       if (index <= 2) baseBg = '#fee2e2';
       else if (index <= 4) baseBg = '#fef3c7';
       else baseBg = '#dcfce7';
    } else if (code === 'G') {
       if (index <= 4) baseBg = '#fee2e2';
       else baseBg = '#dcfce7';
    } else if (code === 'A') {
       if (index <= 5) baseBg = '#fee2e2';
       else baseBg = '#dcfce7';
    }

    let activeBg = '#000';
    let activeColor = '#fff';
    
    if (isSelected) {
       if (score <= 3) { activeBg = '#ef4444'; activeColor = '#fff'; }
       else if (score <= 5) { activeBg = '#22c55e'; activeColor = '#fff'; } // green
       else if (score === 6) { activeBg = '#fde047'; activeColor = '#000'; } // yellow
       else { activeBg = '#16a34a'; activeColor = '#fff'; } // dark green
    }

    return {
      bg: isSelected ? activeBg : baseBg,
      color: isSelected ? activeColor : '#9ca3af'
    }
  }

  const renderPAPIKostick = () => {
    const papiScores: Record<string, number> = assessment.papi_categories || {}
    const questions = assessment.session_type === 'unified'
      ? (assessment.questions || []).filter((q: AssessmentQuestion) => q.category === 'papi_kostick')
      : (assessment.questions || [])
    const orderedCodes = ['N', 'G', 'A', 'L', 'P', 'I', 'T', 'V', 'X', 'S', 'B', 'O', 'R', 'D', 'C', 'Z', 'E', 'K', 'F', 'W'];
    const angleOffset = -Math.PI / 2 - Math.PI / 10;
    
    const maxScoreRadius = 160;
    const codeRadius = 175;
    const grayBandInner = 190;
    const grayBandOuter = 240;
    const colorBandInner = 240;
    const colorBandOuter = 265;

    const papiBands = [
      { id: 'work_direction', label: lang === 'en' ? 'WORK DIRECTION' : 'ARAH KERJA', color: '#1e3a8a', start: -0.5, end: 2.5 },
      { id: 'leadership', label: lang === 'en' ? 'LEADERSHIP' : 'KEPEMIMPINAN', color: '#0284c7', start: 2.5, end: 5.5 },
      { id: 'activity', label: lang === 'en' ? 'ACTIVITY' : 'AKTIVITAS', color: '#0d9488', start: 5.5, end: 7.5 },
      { id: 'social', label: lang === 'en' ? 'SOCIAL NATURE' : 'SIFAT SOSIAL', color: '#65a30d', start: 7.5, end: 11.5 },
      { id: 'work_style', label: lang === 'en' ? 'WORK STYLE' : 'GAYA KERJA', color: '#ea580c', start: 11.5, end: 14.5 },
      { id: 'temperament', label: lang === 'en' ? 'TRAITS' : 'SIFAT', color: '#d97706', start: 14.5, end: 17.5 },
      { id: 'followership', label: lang === 'en' ? 'FOLLOWERSHIP' : 'PENGIKUT', color: '#7e22ce', start: 17.5, end: 19.5 }
    ];

    const getArcPath = (startAngle: number, endAngle: number, radius: number, flip: boolean) => {
      const x1 = 300 + radius * Math.cos(startAngle);
      const y1 = 300 + radius * Math.sin(startAngle);
      const x2 = 300 + radius * Math.cos(endAngle);
      const y2 = 300 + radius * Math.sin(endAngle);
      const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;
      
      if (flip) {
        return `M ${x2} ${y2} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${x1} ${y1}`;
      } else {
        return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
      }
    };

    return (
      <div className={styles.resultContainer} key="papi-result">
        <div className={styles.resultCard}>
          <div className={styles.resultCardHeader}>
            <div>
              <h1 className={styles.resultTitle}>
                {lang === 'en' ? 'PAPI-Kostick Personality Test' : 'Tes Kepribadian PAPI-Kostick'}
              </h1>
              <span style={{ color: 'var(--color-on-surface-variant)' }}>
                {lang === 'en' ? `Language: ${lang.toUpperCase()}` : `Bahasa: ${lang === 'id' ? 'Indonesia' : 'English'}`}
              </span>
            </div>
            <div className={styles.resultMeta}>
              <div className={styles.resultBadge} style={{ background: 'var(--surface-container)' }}>
                <span className={styles.resultBadgeLabel}>{lang === 'en' ? 'Time' : 'Waktu'}</span>
                {formatDuration(getSectionDuration(questions))}
              </div>
              <div className={styles.resultBadge} style={{ background: 'var(--color-secondary-container)' }}>
                N/A
              </div>
            </div>
          </div>

          <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '32px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div className={styles.radarChart} style={{ flex: '1 1 500px', maxWidth: '600px', margin: '0 auto' }}>
                <svg viewBox="0 0 600 600" style={{ width: '100%', height: 'auto', background: '#fff', borderRadius: '50%' }}>
                  <defs>
                    <style>
                      {`
                        .papi-text { font-family: var(--font-sans); }
                        .papi-bold { font-weight: 800; }
                      `}
                    </style>
                  </defs>
                  
                  {/* Radar Grid */}
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((ringScore) => {
                    const r = (ringScore / 9) * maxScoreRadius;
                    const ringPoints = orderedCodes.map((_, index) => {
                      const angle = (Math.PI * 2 * index) / 20 + angleOffset;
                      return `${300 + r * Math.cos(angle)},${300 + r * Math.sin(angle)}`;
                    }).join(' ');
                    return (
                      <polygon
                        key={`ring-${ringScore}`}
                        points={ringPoints}
                        fill="none"
                        stroke={ringScore === 9 ? "#cbd5e1" : "#e2e8f0"}
                        strokeWidth={ringScore === 9 ? "2" : "1"}
                      />
                    );
                  })}

                  {/* Axes and Numbers */}
                  {orderedCodes.map((code, index) => {
                    const angle = (Math.PI * 2 * index) / 20 + angleOffset;
                    const xOuter = 300 + maxScoreRadius * Math.cos(angle);
                    const yOuter = 300 + maxScoreRadius * Math.sin(angle);
                    return (
                      <g key={`axis-${code}`}>
                        <line x1={300} y1={300} x2={xOuter} y2={yOuter} stroke="#cbd5e1" strokeWidth="1" />
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((ringScore) => {
                          const r = (ringScore / 9) * maxScoreRadius;
                          const x = 300 + r * Math.cos(angle);
                          const y = 300 + r * Math.sin(angle);
                          return (
                            <text key={`num-${code}-${ringScore}`} x={x} y={y} fontSize="8" fill="#94a3b8" textAnchor="middle" dominantBaseline="middle" stroke="#fff" strokeWidth="2" paintOrder="stroke" className="papi-text">
                              {ringScore}
                            </text>
                          )
                        })}
                      </g>
                    )
                  })}

                  {/* Data Polygon */}
                  {(() => {
                    const radarPoints = orderedCodes.map((code, index) => {
                      const score = papiScores[code] || 0;
                      const angle = (Math.PI * 2 * index) / 20 + angleOffset;
                      const r = (score / 9) * maxScoreRadius;
                      return `${300 + r * Math.cos(angle)},${300 + r * Math.sin(angle)}`;
                    }).join(' ');

                    return (
                      <>
                        <polygon
                          points={radarPoints}
                          fill="#38bdf8"
                          fillOpacity="0.5"
                          stroke="#0284c7"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        {orderedCodes.map((code, index) => {
                          const score = papiScores[code] || 0;
                          const angle = (Math.PI * 2 * index) / 20 + angleOffset;
                          const r = (score / 9) * maxScoreRadius;
                          return <circle key={`pt-${code}`} cx={300 + r * Math.cos(angle)} cy={300 + r * Math.sin(angle)} r="3" fill="#0284c7" />;
                        })}
                      </>
                    )
                  })()}

                  {/* Codes Ring */}
                  {orderedCodes.map((code, index) => {
                    const angle = (Math.PI * 2 * index) / 20 + angleOffset;
                    const x = 300 + codeRadius * Math.cos(angle);
                    const y = 300 + codeRadius * Math.sin(angle);
                    return (
                      <text key={`label-${code}`} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="14" fill="#475569" className="papi-text papi-bold">
                        {code}
                      </text>
                    );
                  })}

                  {/* Gray Band (Descriptions) */}
                  {orderedCodes.map((code, index) => {
                    const catInfo = PAPI_CATEGORIES[code as keyof typeof PAPI_CATEGORIES];
                    const name = lang === 'en' ? catInfo.name : catInfo.nameId;
                    const startAngle = (Math.PI * 2 * (index - 0.5)) / 20 + angleOffset;
                    const endAngle = (Math.PI * 2 * (index + 0.5)) / 20 + angleOffset;
                    const midAngle = (startAngle + endAngle) / 2;
                    const normalizedMid = (midAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
                    const flip = normalizedMid > 0 && normalizedMid < Math.PI;

                    const bgPath = `
                      M ${300 + grayBandInner * Math.cos(startAngle)} ${300 + grayBandInner * Math.sin(startAngle)}
                      A ${grayBandInner} ${grayBandInner} 0 0 1 ${300 + grayBandInner * Math.cos(endAngle)} ${300 + grayBandInner * Math.sin(endAngle)}
                      L ${300 + grayBandOuter * Math.cos(endAngle)} ${300 + grayBandOuter * Math.sin(endAngle)}
                      A ${grayBandOuter} ${grayBandOuter} 0 0 0 ${300 + grayBandOuter * Math.cos(startAngle)} ${300 + grayBandOuter * Math.sin(startAngle)}
                      Z
                    `;

                    return (
                      <g key={`gray-${code}`}>
                        <path d={bgPath} fill="#f1f5f9" stroke="#fff" strokeWidth="2" />
                        <path id={`textPath-${code}`} d={getArcPath(startAngle, endAngle, (grayBandInner + grayBandOuter) / 2 + (flip ? -3 : 3), flip)} fill="none" />
                        <text fill="#64748b" fontSize="8" className="papi-text papi-bold">
                          <textPath href={`#textPath-${code}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                            {name}
                          </textPath>
                        </text>
                      </g>
                    )
                  })}

                  {/* Outer Colored Bands (Dimensions) */}
                  {papiBands.map((band) => {
                    const startAngle = (Math.PI * 2 * band.start) / 20 + angleOffset;
                    const endAngle = (Math.PI * 2 * band.end) / 20 + angleOffset;
                    const midAngle = (startAngle + endAngle) / 2;
                    const normalizedMid = (midAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
                    const flip = normalizedMid > 0 && normalizedMid < Math.PI;
                    const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

                    const bgPath = `
                      M ${300 + colorBandInner * Math.cos(startAngle)} ${300 + colorBandInner * Math.sin(startAngle)}
                      A ${colorBandInner} ${colorBandInner} 0 ${largeArcFlag} 1 ${300 + colorBandInner * Math.cos(endAngle)} ${300 + colorBandInner * Math.sin(endAngle)}
                      L ${300 + colorBandOuter * Math.cos(endAngle)} ${300 + colorBandOuter * Math.sin(endAngle)}
                      A ${colorBandOuter} ${colorBandOuter} 0 ${largeArcFlag} 0 ${300 + colorBandOuter * Math.cos(startAngle)} ${300 + colorBandOuter * Math.sin(startAngle)}
                      Z
                    `;

                    return (
                      <g key={`band-${band.id}`}>
                        <path d={bgPath} fill={band.color} stroke="#fff" strokeWidth="2" />
                        <path id={`textPathBand-${band.id}`} d={getArcPath(startAngle, endAngle, (colorBandInner + colorBandOuter) / 2 + (flip ? -4 : 4), flip)} fill="none" />
                        <text fill="#fff" fontSize="10" letterSpacing="1" className="papi-text papi-bold">
                          <textPath href={`#textPathBand-${band.id}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                            {band.label}
                          </textPath>
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>

              <div style={{ flex: '1 1 400px', maxHeight: '600px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-sans)' }}>
                  <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 10 }}>
                    <tr>
                      <th style={{ padding: '16px', borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '0.875rem', fontWeight: 800, textAlign: 'center' }}>
                        {lang === 'en' ? 'CATEGORY' : 'KATEGORI'}
                      </th>
                      <th style={{ padding: '16px', borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '0.875rem', fontWeight: 800 }}>
                        {lang === 'en' ? 'DESCRIPTION' : 'DESKRIPSI'}
                      </th>
                      <th style={{ padding: '16px', borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '0.875rem', fontWeight: 800, textAlign: 'center' }}>
                        {lang === 'en' ? 'SCORE' : 'SKOR'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedCodes.map((code) => {
                      const catInfo = PAPI_CATEGORIES[code as keyof typeof PAPI_CATEGORIES];
                      const score = papiScores[code] || 0;
                      return (
                        <tr key={code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '16px', fontWeight: 700, color: '#334155', textAlign: 'center' }}>{code}</td>
                          <td style={{ padding: '16px', color: '#475569', fontWeight: 500 }}>{lang === 'en' ? catInfo.name : catInfo.nameId}</td>
                          <td style={{ padding: '16px', fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>{score}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {Object.entries(PAPI_DIMENSIONS).map(([dimKey, dim]) => (
              <div key={dimKey} className={styles.papiDimensionBlock} style={{ marginTop: '32px' }}>
                <div className={styles.papiDimensionHeader}>
                  {lang === 'en' ? dim.name : dim.nameId}
                </div>
                <div className={styles.papiTableWrapper}>
                  <table className={styles.papiDetailedTable}>
                    <tbody>
                      {dim.categories.map((code) => {
                        const catInfo = PAPI_CATEGORIES[code as keyof typeof PAPI_CATEGORIES]
                        const score = papiScores[code] || 0
                        const desc = getPapiDescription(code, score, lang)
                        
                        return (
                          <tr key={code}>
                            <td className={styles.papiCodeCol}>
                              <strong>{code}</strong>
                            </td>
                            <td className={styles.papiNameCol}>
                              {lang === 'en' ? catInfo.name : catInfo.nameId}
                            </td>
                            <td className={styles.papiScaleCol}>
                              <div className={styles.papiScaleRow}>
                                {Array.from({ length: 10 }, (_, i) => {
                                  const colors = getScaleColors(code, i, score);
                                  return (
                                    <div 
                                      key={i} 
                                      className={styles.papiScaleCell}
                                      style={{
                                        backgroundColor: colors.bg,
                                        color: colors.color,
                                        fontWeight: i === score ? 900 : 500,
                                        borderRight: i < 9 ? '2px solid #000' : 'none'
                                      }}
                                    >
                                      {i}
                                    </div>
                                  )
                                })}
                              </div>
                            </td>
                            <td className={styles.papiDescCol}>
                              {desc}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    )
  }

  if (sessionType === 'working_principle') return <ResultShell>{renderWorkingPrinciple()}</ResultShell>
  if (sessionType === 'cognitive_iq') return <ResultShell>{renderCognitiveIQ()}</ResultShell>
  if (sessionType === 'papi_kostick') return <ResultShell>{renderPAPIKostick()}</ResultShell>
  
  if (sessionType === 'unified') {
    return (
      <ResultShell>
      <div className={styles.unifiedResultPage}>
        <div className={styles.resultContainer} style={{ paddingBottom: '0' }}>
          <div className={styles.resultHero}>
            <div>
              <div className={styles.resultHeroKicker}>
                {lang === 'en' ? 'Assessment Complete' : 'Assessment Selesai'}
              </div>
              <h1 className={styles.resultHeroTitle}>
                {lang === 'en' ? 'Unified Assessment Result' : 'Hasil Assessment Unified'}
              </h1>
              <span className={styles.resultHeroSub}>
                {assessment.company_name ? assessment.company_name : (lang === 'en' ? 'All assessment sections' : 'Semua bagian assessment')}
              </span>
            </div>
            <div className={styles.resultMeta}>
              <div className={styles.resultBadge} style={{ background: '#fff' }}>
                <span className={styles.resultBadgeLabel}>{lang === 'en' ? 'Total Time' : 'Total Waktu'}</span>
                {formatDuration(getTotalDuration())}
              </div>
            </div>
          </div>
        </div>
        
        {renderWorkingPrinciple()}
        {renderCognitiveIQ()}
        {renderPAPIKostick()}
        
        <div className={styles.resultContainer} style={{ paddingTop: '20px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
            <Link href={`/assessment/${id}/review`} className={styles.reviewBtn} style={{ background: 'var(--color-green)', color: '#fff' }}>
              {lang === 'en' ? 'View Unified Answers & Explanations' : 'Lihat Semua Jawaban & Pembahasan'}
            </Link>
          </div>
        </div>
      </div>
      </ResultShell>
    )
  }

  return <ResultShell><div className={styles.emptyState}>Unknown session type: {sessionType}</div></ResultShell>
}
