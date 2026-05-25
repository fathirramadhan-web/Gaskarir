'use client'

import { useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import Link from 'next/link'
import { deleteInterview } from '@/hooks/use-api'
import styles from './page.module.css'

type FeatureTab = 'semua' | 'interview' | 'assessment' | 'cv'
type HistoryFeature = Exclude<FeatureTab, 'semua'>
type StatusTone = 'done' | 'progress' | 'setup'

type InterviewRecord = {
  id: string
  job_title: string
  company_name: string | null
  industry: string
  status: string
  created_at: string
}

type AssessmentRecord = {
  id: string
  session_type: string
  status: string
  company_name: string | null
  total_score: number | null
  max_score: number | null
  percentage: number | null
  iq_score: number | null
  iq_category: string | null
  current_section: string | null
  created_at: string
  completed_at: string | null
}

type CVAnalysisRecord = {
  id: string
  file_name: string
  ats_score: number | null
  keyword_score: number | null
  format_score: number | null
  job_description: string | null
  created_at: string
}

type HistoryItem = {
  id: string
  feature: HistoryFeature
  title: string
  description: string
  status: string
  statusTone: StatusTone
  date: string
  timestamp: number
  href: string
  icon: string
  color: string
  metric?: string
  canDelete?: boolean
}

const tabs: { id: FeatureTab; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'interview', label: 'Interview' },
  { id: 'assessment', label: 'Assessment' },
  { id: 'cv', label: 'CV Analyze' },
]

const cardColors = ['cardPink', 'cardBlue', 'cardYellow', 'cardGreen', 'cardOrange']

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Request failed')
  return json.data || []
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getInterviewStatus(status: string): { label: string; tone: StatusTone } {
  if (status === 'completed') return { label: 'Selesai', tone: 'done' }
  if (status === 'in_progress') return { label: 'Tidak Selesai', tone: 'progress' }
  return { label: 'Setup', tone: 'setup' }
}

function getAssessmentTitle(sessionType: string) {
  const titles: Record<string, string> = {
    unified: 'Full Assessment',
    working_principle: 'Working Principle Fitness',
    cognitive_iq: 'W-Cognitive IQ Ability',
    papi_kostick: 'PAPIKostick Ver 2',
  }
  return titles[sessionType] || 'Assessment'
}

function getAssessmentDescription(assessment: AssessmentRecord) {
  if (assessment.company_name) {
    return `Assessment untuk ${assessment.company_name}`
  }
  if (assessment.current_section) {
    return `Bagian terakhir: ${getAssessmentTitle(assessment.current_section)}`
  }
  return 'Assessment karier berbasis AI'
}

function getAssessmentMetric(assessment: AssessmentRecord) {
  if (assessment.percentage !== null) return `${assessment.percentage}%`
  if (assessment.iq_score !== null) return `IQ ${assessment.iq_score}`
  if (assessment.total_score !== null && assessment.max_score) {
    return `${assessment.total_score}/${assessment.max_score}`
  }
  return undefined
}

function mapHistoryItems(
  interviews: InterviewRecord[],
  assessments: AssessmentRecord[],
  analyses: CVAnalysisRecord[]
) {
  const completedInterviews = interviews.filter((interview) => interview.status === 'completed')
  const completedAssessments = assessments.filter((assessment) => assessment.status === 'completed')

  const interviewItems: HistoryItem[] = completedInterviews.map((interview, index) => {
    const status = getInterviewStatus(interview.status)
    return {
      id: interview.id,
      feature: 'interview',
      title: interview.job_title,
      description: `Wawancara ${interview.company_name || 'tanpa nama perusahaan'} - ${interview.industry}`,
      status: status.label,
      statusTone: status.tone,
      date: formatDate(interview.created_at),
      timestamp: new Date(interview.created_at).getTime(),
      href: `/interview/${interview.id}/result`,
      icon: 'record_voice_over',
      color: cardColors[index % cardColors.length],
      canDelete: true,
    }
  })

  const assessmentItems: HistoryItem[] = completedAssessments.map((assessment, index) => ({
    id: assessment.id,
    feature: 'assessment',
    title: getAssessmentTitle(assessment.session_type),
    description: getAssessmentDescription(assessment),
    status: 'Selesai',
    statusTone: 'done',
    date: formatDate(assessment.completed_at || assessment.created_at),
    timestamp: new Date(assessment.completed_at || assessment.created_at).getTime(),
    href: `/assessment/${assessment.id}/result`,
    icon: 'assignment',
    color: cardColors[(index + 1) % cardColors.length],
    metric: getAssessmentMetric(assessment),
  }))

  const cvItems: HistoryItem[] = analyses.map((analysis, index) => ({
    id: analysis.id,
    feature: 'cv',
    title: analysis.file_name,
    description: analysis.job_description ? 'Analisis CV dengan target lowongan' : 'Analisis CV ATS umum',
    status: 'Selesai',
    statusTone: 'done',
    date: formatDate(analysis.created_at),
    timestamp: new Date(analysis.created_at).getTime(),
    href: `/cv/analyze/${analysis.id}`,
    icon: 'description',
    color: cardColors[(index + 2) % cardColors.length],
    metric: analysis.ats_score !== null ? `${analysis.ats_score}% ATS` : undefined,
  }))

  return [...interviewItems, ...assessmentItems, ...cvItems].sort((a, b) => b.timestamp - a.timestamp)
}

export default function UnifiedHistoryPage() {
  const [activeTab, setActiveTab] = useState<FeatureTab>('semua')
  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)

  const loadHistory = async () => {
    setLoading(true)
    setError(null)

    try {
      const [interviews, assessments, analyses] = await Promise.all([
        fetchJson<InterviewRecord[]>('/api/interviews'),
        fetchJson<AssessmentRecord[]>('/api/assessments'),
        fetchJson<CVAnalysisRecord[]>('/api/cv/analyses'),
      ])
      setItems(mapHistoryItems(interviews, assessments, analyses))
    } catch (err) {
      console.error('Failed to load history:', err)
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  const filteredItems = useMemo(() => {
    if (activeTab === 'semua') return items
    return items.filter((item) => item.feature === activeTab)
  }, [activeTab, items])

  const counts = useMemo(() => ({
    semua: items.length,
    interview: items.filter((item) => item.feature === 'interview').length,
    assessment: items.filter((item) => item.feature === 'assessment').length,
    cv: items.filter((item) => item.feature === 'cv').length,
  }), [items])

  const handleDeleteClick = (interviewId: string, e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setShowDeleteModal(interviewId)
  }

  const confirmDelete = async () => {
    if (!showDeleteModal) return
    setDeletingId(showDeleteModal)

    try {
      await deleteInterview(showDeleteModal)
      await loadHistory()
    } catch (err) {
      console.error('Failed to delete interview:', err)
      alert('Gagal menghapus interview')
    } finally {
      setDeletingId(null)
      setShowDeleteModal(null)
    }
  }

  const renderEmptyState = () => (
    <div className={styles.emptyState}>
      <span className={`material-symbols-outlined ${styles.emptyIcon}`}>history</span>
      <h3 className={styles.emptyTitle}>Belum Ada Riwayat</h3>
      <p className={styles.emptyDesc}>
        Riwayat interview, assessment, dan CV analyze akan tampil di sini setelah sesi atau analisis selesai.
      </p>
      <div className={styles.emptyActions}>
        <Link href="/interview/setup" className={styles.startBtn}>Mulai Interview</Link>
        <Link href="/assessment/setup" className={styles.secondaryBtn}>Assessment</Link>
        <Link href="/cv" className={styles.secondaryBtn}>CV Analyze</Link>
      </div>
    </div>
  )

  const renderList = () => {
    if (filteredItems.length === 0) return renderEmptyState()

    return (
      <div className={styles.list}>
        {filteredItems.map((item) => (
          <Link key={`${item.feature}-${item.id}`} href={item.href} className={`${styles.card} ${styles[item.color]}`}>
            <div className={styles.cardIconWrap}>
              <span className={`material-symbols-outlined ${styles.featureIcon}`}>{item.icon}</span>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleBlock}>
                  <span className={styles.featureLabel}>
                    {item.feature === 'cv' ? 'CV Analyze' : item.feature}
                  </span>
                  <span className={styles.cardName}>{item.title}</span>
                </div>
                <div className={styles.cardActions}>
                  {item.metric && <span className={styles.metricTag}>{item.metric}</span>}
                  <span className={`${styles.cardTag} ${styles[item.statusTone]}`}>{item.status}</span>
                  {item.canDelete && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteClick(item.id, e)}
                      className={styles.deleteBtn}
                      disabled={deletingId === item.id}
                      title="Hapus interview"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  )}
                </div>
              </div>
              <p className={styles.cardDesc}>{item.description}</p>
              <div className={styles.cardMeta}>
                <span className={`material-symbols-outlined ${styles.cardIcon}`}>calendar_today</span>
                <span>{item.date}</span>
              </div>
            </div>
            <span className={`material-symbols-outlined ${styles.arrowIcon}`}>chevron_right</span>
          </Link>
        ))}
      </div>
    )
  }

  const renderContent = () => {
    if (loading) {
      return <div className={styles.loadingState}>Memuat riwayat...</div>
    }

    if (error) {
      return (
        <div className={styles.emptyState}>
          <span className={`material-symbols-outlined ${styles.emptyIcon}`}>error</span>
          <h3 className={styles.emptyTitle}>Riwayat Gagal Dimuat</h3>
          <p className={styles.emptyDesc}>{error}</p>
          <button type="button" className={styles.startBtn} onClick={loadHistory}>Coba Lagi</button>
        </div>
      )
    }

    return renderList()
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link href="/dashboard" className={styles.backBtn}>
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <span className={styles.topBarTitle}>Riwayat</span>
      </div>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Riwayat Aktivitas</h1>
          <p className={styles.subtitle}>
            Pantau hasil interview, assessment, dan CV analyze dalam satu tempat.
          </p>
        </div>

        <div className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
              <span className={styles.tabCount}>{counts[tab.id]}</span>
            </button>
          ))}
        </div>

        {renderContent()}
      </div>

      {showDeleteModal && (
        <div className={styles.modalOverlay} onClick={() => !deletingId && setShowDeleteModal(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Hapus Riwayat?</h3>
            <p className={styles.modalDesc}>
              Apakah Anda yakin ingin menghapus riwayat interview ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className={styles.modalActions}>
              <button
                className={styles.modalBtnCancel}
                onClick={() => setShowDeleteModal(null)}
                disabled={deletingId !== null}
              >
                Batal
              </button>
              <button
                className={styles.modalBtnDelete}
                onClick={confirmDelete}
                disabled={deletingId !== null}
              >
                {deletingId ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
