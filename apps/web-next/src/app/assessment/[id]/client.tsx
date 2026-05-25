'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { LoadingResult } from '@/components/loading-result'
import {
  ASSESSMENT_SECTION_LIMIT_SECONDS,
  ASSESSMENT_SECTION_ORDER,
  getAssessmentQuestionSection,
  getAssessmentTiming,
} from '@/lib/assessment-time'
import styles from './session.module.css'

const SECTION_ORDER: readonly string[] = ASSESSMENT_SECTION_ORDER

const SECTION_LABELS: Record<string, { en: string; id: string }> = {
  working_principle: { en: 'Working Principle Fitness', id: 'Kecocokan Prinsip Kerja' },
  cognitive_iq: { en: 'W-Cognitive IQ Ability', id: 'Tes Kemampuan IQ Kognitif' },
  papi_kostick: { en: 'PAPIKostick Ver 2', id: 'Tes Kepribadian PAPIKostick' },
}

type AssessmentOption = {
  label?: string
  value?: string
}

type SessionAnswer = {
  userAnswer?: string | null
  selectedPair?: 'a' | 'b' | null
  durationSeconds?: number | null
  submitted?: boolean
}

type AssessmentQuestion = {
  id: string
  category?: string | null
  question_type?: string | null
  question_text: string
  options?: AssessmentOption[] | null
  pair_a?: string | null
  pair_b?: string | null
}

type AssessmentData = {
  status?: string
  current_section?: string | null
  session_type?: string | null
  started_at?: string | null
  language?: 'id' | 'en'
  company_name?: string | null
  questions?: AssessmentQuestion[]
  answers?: Array<{
    question_id: string
    user_answer?: string | null
    selected_pair?: 'a' | 'b' | null
    duration_seconds?: number | null
  }>
}

function stripOptionPrefix(text: string) {
  return text.replace(/^[A-Ea-e][.)]\s*/, '').trim()
}

function getOptionLetter(opt: AssessmentOption, index: number) {
  const value = String(opt.value || '').trim()
  const label = String(opt.label || '').trim()
  const labelMatch = label.match(/^([A-Ea-e])(?:[.)]|\s|$)/)

  if (/^[A-Ea-e]$/.test(value)) return value.toUpperCase()
  if (labelMatch) return labelMatch[1].toUpperCase()

  return String.fromCharCode(65 + index)
}

function getOptionText(opt: AssessmentOption) {
  const value = String(opt.value || '').trim()
  const label = String(opt.label || '').trim()
  const cleanLabel = stripOptionPrefix(label)
  const cleanValue = stripOptionPrefix(value)
  const optionLetter = getOptionLetter(opt, 0)

  if (/^[A-Ea-e]$/.test(value)) return cleanLabel || value.toUpperCase()
  if (cleanValue && cleanValue !== optionLetter) return cleanValue
  if (cleanLabel) return cleanLabel

  return value || label
}

function getInitialSection(data: AssessmentData) {
  const timing = getAssessmentTiming({
    sessionType: data.session_type,
    currentSection: data.current_section,
    startedAt: data.started_at,
  })

  if (timing.currentSection) return timing.currentSection

  if (data.session_type !== 'unified') {
    return data.current_section || data.session_type || 'working_principle'
  }

  return data.current_section || SECTION_ORDER[0] || 'working_principle'
}

export default function AssessmentSessionClient({ id }: { id: string }) {
  const router = useRouter()
  const [assessment, setAssessment] = useState<AssessmentData | null>(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, SessionAnswer>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const completingRef = useRef(false)
  const syncedSectionRef = useRef<string | null>(null)
  const [currentSection, setCurrentSection] = useState<string>('working_principle')
  
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)

  // Get questions for current section
  const allQuestions = assessment?.questions || []
  const isUnified = assessment?.session_type === 'unified'

  const sectionQuestions = isUnified
    ? allQuestions.filter((q) => q.category === currentSection)
    : allQuestions

  const currentQuestion = sectionQuestions[currentIdx]
  const lang = assessment?.language || 'id'
  const companyName = assessment?.company_name || ''

  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null

  const syncSection = useCallback(async (section: string, startedAt?: string | null) => {
    const syncKey = `${section}:${startedAt || ''}`
    if (syncedSectionRef.current === syncKey) return
    syncedSectionRef.current = syncKey
    const sectionStartedAt = startedAt || new Date().toISOString()

    try {
      await fetch(`/api/assessments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSection: section,
          startedAt: sectionStartedAt,
        }),
      })
      setAssessment(prev => prev
        ? {
            ...prev,
            current_section: section,
            started_at: sectionStartedAt,
          }
        : prev
      )
    } catch (err) {
      console.error('Failed to sync assessment section:', err)
      syncedSectionRef.current = null
    }
  }, [id])

  useEffect(() => {
    if (isFinishing || isRedirecting) {
      setProcessingProgress(10)
      const interval = setInterval(() => {
        setProcessingProgress(p => {
          const next = p + Math.floor(Math.random() * 15)
          return next > 95 ? 95 : next
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [isFinishing, isRedirecting])

  // Fetch assessment data
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/assessments/${id}`)
        const json = await res.json()
        if (json.data) {
          // If assessment is already completed, redirect to result page
          if (json.data.status === 'completed') {
            setIsRedirecting(true)
            router.replace(`/assessment/${id}/result`)
            return
          }

          setAssessment(json.data)

          // Pre-fill already submitted answers
          const existingAnswers: Record<string, SessionAnswer> = {}
          for (const ans of (json.data.answers || [])) {
            existingAnswers[ans.question_id] = {
              userAnswer: ans.user_answer,
              selectedPair: ans.selected_pair,
              durationSeconds: ans.duration_seconds,
              submitted: true,
            }
          }
          setAnswers(existingAnswers)
          setCurrentSection(getInitialSection(json.data))
        }
      } catch (err) {
        console.error('Failed to load assessment:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, router])

  // Determine the active sub-test timer from the absolute server start time.
  useEffect(() => {
    if (!assessment?.started_at) {
      setTimeLeft(null)
      return
    }

    const timing = getAssessmentTiming({
      sessionType: assessment.session_type,
      currentSection: assessment.current_section,
      startedAt: assessment.started_at,
    })

    setCurrentSection(timing.currentSection)
    setTimeLeft(timing.sectionRemainingSeconds)
  }, [assessment])

  // Timer based on wall-clock time, so it keeps moving while the tab/device is inactive.
  useEffect(() => {
    if (!assessment?.started_at) return

    const tick = () => {
      const timing = getAssessmentTiming({
        sessionType: assessment.session_type,
        currentSection: assessment.current_section,
        startedAt: assessment.started_at,
      })

      setTimeLeft(timing.sectionRemainingSeconds)

      if (timing.currentSection !== currentSection) {
        setCurrentSection(timing.currentSection)
        setCurrentIdx(0)
        void syncSection(timing.currentSection, timing.currentSectionStartedAt)
      }

      if (timing.expired) {
        void handleComplete()
      }
    }

    tick()
    timerRef.current = setInterval(tick, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [assessment?.current_section, assessment?.started_at, assessment?.session_type, currentSection, syncSection])

  // Reset question start time on navigation
  useEffect(() => {
    setQuestionStartTime(Date.now())
  }, [currentIdx])

  function getQuestionSection(q: AssessmentQuestion): string {
    return getAssessmentQuestionSection(q, assessment?.session_type)
  }

  function setAnswer(questionId: string, value: Partial<SessionAnswer>) {
    setAnswers(prev => ({ ...prev, [questionId]: { ...prev[questionId], ...value } }))
  }

  async function submitCurrentAnswer() {
    if (!currentQuestion || submitting) return
    if (currentAnswer?.submitted) {
      if (currentIdx < sectionQuestions.length - 1) {
        setCurrentIdx(currentIdx + 1)
      }
      return
    }

    const durationSeconds = Math.round((Date.now() - questionStartTime) / 1000)
    setSubmitting(true)

    try {
      const section = getQuestionSection(currentQuestion)
      const payload: {
        questionId: string
        durationSeconds: number
        userAnswer?: string
        selectedPair?: 'a' | 'b'
      } = {
        questionId: currentQuestion.id,
        durationSeconds,
      }

      if (section === 'working_principle' || section === 'cognitive_iq') {
        payload.userAnswer = currentAnswer?.userAnswer || ''
      } else if (section === 'papi_kostick') {
        payload.selectedPair = currentAnswer?.selectedPair || 'a'
      }

      const res = await fetch(`/api/assessments/${id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        if (res.status === 408) {
          await handleComplete()
        } else if (res.status === 409 && assessment?.started_at) {
          const timing = getAssessmentTiming({
            sessionType: assessment.session_type,
            currentSection: assessment.current_section,
            startedAt: assessment.started_at,
          })
          setCurrentSection(timing.currentSection)
          setCurrentIdx(0)
          setTimeLeft(timing.sectionRemainingSeconds)
          void syncSection(timing.currentSection, timing.currentSectionStartedAt)
        }
        throw new Error(json.error || 'Failed to submit answer')
      }

      setAnswer(currentQuestion.id, { durationSeconds, submitted: true })

      // Auto-advance
      if (currentIdx < sectionQuestions.length - 1) {
        setCurrentIdx(currentIdx + 1)
      }
    } catch (err) {
      console.error('Failed to submit answer:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSectionComplete = useCallback(async () => {
    if (!isUnified) {
      // Single test — just complete
      await handleComplete()
      return
    }

    // Move to next section
    const currentSectionIdx = SECTION_ORDER.indexOf(currentSection)
    if (currentSectionIdx < SECTION_ORDER.length - 1) {
      const nextSection = SECTION_ORDER[currentSectionIdx + 1]
      const nextStartedAt = new Date().toISOString()
      setCurrentSection(nextSection)
      setCurrentIdx(0)
      setTimeLeft(ASSESSMENT_SECTION_LIMIT_SECONDS[nextSection] || null)
      await syncSection(nextSection, nextStartedAt)
    } else {
      // All sections done
      await handleComplete()
    }
  }, [currentSection, isUnified, syncSection])

  const handleComplete = useCallback(async () => {
    if (submitting || completingRef.current) return
    completingRef.current = true
    setSubmitting(true)
    setIsFinishing(true)
    try {
      const res = await fetch(`/api/assessments/${id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const json = await res.json()
      if (json.data) {
        router.push(`/assessment/${id}/result`)
      } else {
        throw new Error(json.error || 'Failed to complete assessment')
      }
    } catch (err) {
      console.error('Failed to complete assessment:', err)
      completingRef.current = false
    } finally {
      setSubmitting(false)
    }
  }, [id, router, submitting])

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // Simpler progress calc
  const answeredCount = sectionQuestions.filter((q) => answers[q.id]?.submitted).length
  const progress = sectionQuestions.length > 0 ? (answeredCount / sectionQuestions.length) * 100 : 0

  const currentSectionIdx = SECTION_ORDER.indexOf(currentSection)

  const sectionLabel = SECTION_LABELS[currentSection]

  if (loading || isRedirecting) {
    return (
      <LoadingResult
        title={isRedirecting
          ? (lang === 'en' ? 'Getting your result ready...' : 'Lagi nyiapin hasil...')
          : (lang === 'en' ? 'Loading your data...' : 'Lagi ambil data...')}
        subtitle={lang === 'en' ? 'Hang tight, this will just take a sec.' : 'Bentar ya, jangan kemana-mana dulu.'}
        actionHref="/dashboard"
      />
    )
  }

  if (!assessment) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>Assessment not found.</div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {/* Submitting/Finishing Modal */}
      {isFinishing && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCardCenter}>
            <h3 className={styles.modalTitleCenter}>
              {lang === 'en' ? 'Processing your score...' : 'Sedang memproses skor kamu...'}
            </h3>
            <p className={styles.modalDescCenter}>
              {lang === 'en' ? 'This process will take a moment, please be patient!' : 'Proses ini bakal makan waktu sebentar, jadi sabar ya!'}
            </p>
            <div className={styles.progressBarWrapper}>
              <div className={styles.progressBarFill} style={{ width: `${processingProgress}%` }}></div>
            </div>
            <p className={styles.progressTextSmall}>{processingProgress}%</p>
            <div className={styles.processingPill}>
              {lang === 'en' ? 'Processing...' : 'Memproses...'}
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Image src="/gaskarir-logo.png" alt="GasKarir Logo" width={48} height={48} style={{ border: '2px solid #000', borderRadius: '8px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)', objectFit: 'cover' }} />
          GasKarir
        </div>
        <div className={styles.topBarCenter}>
          <span className={styles.topBarTitle}>
            {lang === 'en' ? sectionLabel?.en : sectionLabel?.id}
          </span>
          {companyName && (
            <span className={styles.companyBadge}>
              {companyName}
            </span>
          )}
        </div>
        {timeLeft !== null && (
          <div className={timeLeft < 60 ? styles.timerWarning : styles.timerBox}>
            {formatTime(timeLeft)}
          </div>
        )}
      </nav>

      <div className={styles.container}>
        {/* Progress */}
        <div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <div className={styles.progressText}>
            {lang === 'en'
              ? `Question ${currentIdx + 1} of ${sectionQuestions.length}`
              : `Soal ${currentIdx + 1} dari ${sectionQuestions.length}`}
          </div>
        </div>

        {/* Question Card */}
        {currentQuestion && (
          <div className={styles.questionCard}>
            <div className={styles.questionNumber}>
              {lang === 'en' ? `Question ${currentIdx + 1}` : `Soal ${currentIdx + 1}`}
              {currentQuestion.question_type && ` — ${currentQuestion.question_type}`}
            </div>

            {/* Working Principle — Multiple Choice (A-D) */}
            {getQuestionSection(currentQuestion) === 'working_principle' && (
              <>
                <p className={styles.questionText}>{currentQuestion.question_text}</p>
                <div className={styles.optionsGrid}>
                  {(currentQuestion.options || []).map((opt, index) => (
                    <button
                      key={`${opt.value}-${index}`}
                      className={currentAnswer?.userAnswer === opt.value ? styles.optionBtnSelected : styles.optionBtn}
                      onClick={() => setAnswer(currentQuestion.id, { userAnswer: opt.value })}
                      disabled={currentAnswer?.submitted}
                    >
                      <span className={styles.optionLetter}>{getOptionLetter(opt, index)}</span>
                      <span className={styles.optionText}>{getOptionText(opt)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Cognitive IQ — Multiple Choice (A-E) */}
            {getQuestionSection(currentQuestion) === 'cognitive_iq' && (
              <>
                <p className={styles.questionText}>{currentQuestion.question_text}</p>
                <div className={styles.optionsGrid}>
                  {(currentQuestion.options || []).map((opt, index) => (
                    <button
                      key={`${opt.value}-${index}`}
                      className={currentAnswer?.userAnswer === opt.value ? styles.optionBtnSelected : styles.optionBtn}
                      onClick={() => setAnswer(currentQuestion.id, { userAnswer: opt.value })}
                      disabled={currentAnswer?.submitted}
                    >
                      <span className={styles.optionLetter}>{getOptionLetter(opt, index)}</span>
                      <span className={styles.optionText}>{getOptionText(opt)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* PAPI — Forced Choice */}
            {getQuestionSection(currentQuestion) === 'papi_kostick' && (
              <>
                <p className={styles.questionText}>
                  {lang === 'en' ? 'Choose the statement that best describes you:' : 'Pilih pernyataan yang paling menggambarkan Anda:'}
                </p>
                <div className={styles.pairContainer}>
                  <button
                    className={currentAnswer?.selectedPair === 'a' ? styles.pairBtnSelected : styles.pairBtn}
                    onClick={() => setAnswer(currentQuestion.id, { selectedPair: 'a' })}
                    disabled={currentAnswer?.submitted}
                  >
                    {currentQuestion.pair_a}
                  </button>
                  <button
                    className={currentAnswer?.selectedPair === 'b' ? styles.pairBtnSelected : styles.pairBtn}
                    onClick={() => setAnswer(currentQuestion.id, { selectedPair: 'b' })}
                    disabled={currentAnswer?.submitted}
                  >
                    {currentQuestion.pair_b}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className={styles.testNav}>
          <button
            className={styles.navBtn}
            onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
            disabled={currentIdx === 0}
          >
            ← {lang === 'en' ? 'Previous' : 'Sebelumnya'}
          </button>

          {currentIdx < sectionQuestions.length - 1 ? (
            <button
              className={styles.navBtnPrimary}
              onClick={submitCurrentAnswer}
              disabled={submitting || (!currentAnswer?.userAnswer && !currentAnswer?.selectedPair)}
            >
              {submitting
                ? (lang === 'en' ? 'Submitting...' : 'Mengirim...')
                : (lang === 'en' ? 'Next →' : 'Selanjutnya →')}
            </button>
          ) : (
            <button
              className={styles.submitBtn}
              onClick={async () => {
                if (!currentAnswer?.submitted) {
                  await submitCurrentAnswer()
                }
                if (isUnified && currentSectionIdx < SECTION_ORDER.length - 1) {
                  await handleSectionComplete()
                } else {
                  await handleComplete()
                }
              }}
              disabled={submitting}
            >
              {submitting
                ? (lang === 'en' ? 'Processing...' : 'Memproses...')
                : isUnified && currentSectionIdx < SECTION_ORDER.length - 1
                  ? (lang === 'en' ? `Next: ${SECTION_LABELS[SECTION_ORDER[currentSectionIdx + 1]]?.en}` : `Lanjut: ${SECTION_LABELS[SECTION_ORDER[currentSectionIdx + 1]]?.id}`)
                  : (lang === 'en' ? 'Complete Test' : 'Selesaikan Tes')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
