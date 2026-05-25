'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { use } from 'react'
import { LoadingResult } from '@/components/loading-result'
import styles from '../../assessment.module.css'

type AssessmentOption = {
  label?: string
  value?: string
  score?: number
}

type ReviewAnswer = {
  user_answer?: string | null
  selected_pair?: 'a' | 'b' | null
  is_correct?: boolean | null
  score?: number | null
}

type AssessmentReviewItem = {
  id: string
  category?: string | null
  question_type?: string | null
  question_text: string
  pair_a?: string | null
  pair_b?: string | null
  options?: AssessmentOption[] | null
  correct_answer?: string | null
  explanation?: string | null
  answer?: ReviewAnswer | null
}

type AssessmentData = {
  language?: 'id' | 'en'
  session_type?: string | null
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

function getOptionDisplay(opt: AssessmentOption, index: number) {
  const letter = getOptionLetter(opt, index)
  const text = getOptionText(opt)

  return text && text !== letter ? `${letter}. ${text}` : letter
}

function getPapiPairText(item: AssessmentReviewItem) {
  const [fallbackA = '', fallbackB = ''] = item.question_text.split('|').map(part => part.trim())

  return {
    a: item.pair_a || fallbackA,
    b: item.pair_b || fallbackB,
  }
}

export default function AssessmentReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [assessment, setAssessment] = useState<AssessmentData | null>(null)
  const [review, setReview] = useState<AssessmentReviewItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/assessments/${id}/review`)
        const json = await res.json()
        if (json.data) {
          setAssessment(json.data.assessment)
          setReview(json.data.review || [])
        }
      } catch (err) {
        console.error('Failed to load review:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <LoadingResult
        title="Lagi nyiapin pembahasan..."
        subtitle="Bentar ya, pembahasannya lagi dirapihin dulu."
        actionHref={`/assessment/${id}/result`}
        actionLabel="Kembali ke Hasil"
      />
    )
  }

  if (!assessment) return <div className={styles.emptyState}>Review not available.</div>

  const lang = assessment.language || 'id'
  const sessionType = assessment.session_type

  const currentItem = review[currentIdx]

  const isIQ = sessionType === 'cognitive_iq' || currentItem?.category === 'cognitive_iq' || currentItem?.category === 'verbal' || currentItem?.category === 'numerical' || currentItem?.category === 'logical' || currentItem?.category === 'spatial'
  const isWP = sessionType === 'working_principle' || currentItem?.category === 'working_principle'
  const isPAPI = sessionType === 'papi_kostick' || currentItem?.category === 'papi_kostick' || Boolean(currentItem?.pair_a || currentItem?.pair_b)
  const answerScore = currentItem?.answer?.score ?? null
  const papiPairs = currentItem ? getPapiPairText(currentItem) : { a: '', b: '' }
  const papiSelected = currentItem?.answer?.selected_pair || null

  return (
    <div className={styles.reviewContainer}>
      {/* Header */}
      <div className={styles.resultHeader}>
        <div>
          <h1 className={styles.resultTitle}>
            {lang === 'en' ? 'Answer Review' : 'Review Jawaban'}
          </h1>
          <p style={{ color: 'var(--color-on-surface-variant)', marginTop: 4 }}>
            {isPAPI
              ? (lang === 'en' ? 'PAPI-Kostick Personality Test - Selected Preferences' : 'Tes Kepribadian PAPI-Kostick - Pilihan Preferensi')
              : isWP
              ? (lang === 'en' ? 'Working Principle Fitness — Answers & Explanations' : 'Kecocokan Prinsip Kerja — Jawaban & Pembahasan')
              : (lang === 'en' ? 'W-Cognitive IQ — Answers & Explanations' : 'Tes IQ Kognitif — Jawaban & Pembahasan')}
          </p>
        </div>
        <Link href={`/assessment/${id}/result`} className={styles.navBtn}>
          ← {lang === 'en' ? 'Back to Result' : 'Kembali ke Hasil'}
        </Link>
      </div>


      {/* Review Card */}
      {currentItem ? (
        <div className={styles.reviewCard}>
          <div className={styles.reviewStatus}>
            <span className={styles.questionNumber}>
              {lang === 'en' ? `Question ${currentIdx + 1}` : `Soal ${currentIdx + 1}`}
              {' / '}
              {review.length}
            </span>
            {isWP && answerScore !== null && (
              <span className={styles.resultBadge} style={{
                background: answerScore >= 80 ? 'var(--color-green)' : answerScore >= 40 ? 'var(--color-secondary-container)' : 'var(--color-error-container)',
              }}>
                {answerScore}/100
              </span>
            )}
          </div>

          {/* Question */}
          <p className={styles.reviewQuestion}>
            {isPAPI
              ? (lang === 'en' ? 'Choose the statement that best described you:' : 'Pernyataan yang dipilih:')
              : currentItem.question_text}
          </p>

          {isPAPI && (
            <div className={styles.papiReviewChoices}>
              {(['a', 'b'] as const).map((choice) => {
                const isSelected = papiSelected === choice
                const choiceText = choice === 'a' ? papiPairs.a : papiPairs.b

                return (
                  <div
                    key={choice}
                    className={isSelected ? styles.papiReviewChoiceSelected : styles.papiReviewChoice}
                  >
                    <div className={styles.papiReviewChoiceLabel}>
                      {lang === 'en' ? `Option ${choice.toUpperCase()}` : `Pilihan ${choice.toUpperCase()}`}
                    </div>
                    <div className={styles.papiReviewChoiceText}>{choiceText || '-'}</div>
                    {isSelected && (
                      <div className={styles.papiReviewSelectedText}>
                        {lang === 'en' ? 'Your choice' : 'Pilihan Anda'}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {isPAPI && !papiSelected && (
            <div className={styles.reviewUserAnswer}>
              {lang === 'en' ? 'Not answered yet.' : 'Belum dijawab.'}
            </div>
          )}

          {/* User's Answer */}
          {!isPAPI && <div>
            <div className={styles.reviewLabel}>
              {lang === 'en' ? 'Your Answer' : 'Jawaban Anda'}
            </div>
            <div className={styles.reviewUserAnswer}>
              {(isIQ || isWP) ? (
                <>
                  {currentItem.answer?.user_answer ? (
                    (() => {
                      if (!currentItem.options) return currentItem.answer.user_answer;
                      const optIndex = currentItem.options.findIndex((o) => o.label === currentItem.answer?.user_answer || o.value === currentItem.answer?.user_answer);
                      const opt = currentItem.options[optIndex];
                      if (!opt) return currentItem.answer.user_answer;
                      return getOptionDisplay(opt, optIndex);
                    })()
                  ) : '—'}
                  {isIQ && currentItem.answer?.is_correct === false && (
                    <span style={{ color: '#dc2626', marginLeft: 8 }}>{lang === 'en' ? 'Incorrect' : 'Salah'}</span>
                  )}
                  {isWP && answerScore !== null && answerScore < 100 && (
                    <span style={{ color: '#dc2626', marginLeft: 8 }}>{lang === 'en' ? 'Below ideal' : 'Belum ideal'}</span>
                  )}
                </>
              ) : (
                currentItem.answer?.user_answer || '—'
              )}
            </div>
          </div>}

          {/* Correct Answer */}
          {!isPAPI && <div>
            <div className={styles.reviewLabel}>
              {lang === 'en' ? 'Correct / Ideal Answer' : 'Jawaban Benar / Ideal'}
            </div>
            <div className={styles.reviewCorrectAnswer}>
              {(isIQ || isWP) ? (
                currentItem.correct_answer ? (
                  (() => {
                    if (!currentItem.options) return currentItem.correct_answer;
                    const optIndex = currentItem.options.findIndex((o) => o.label === currentItem.correct_answer || o.value === currentItem.correct_answer);
                    const opt = currentItem.options[optIndex];
                    if (!opt) return currentItem.correct_answer;
                    return getOptionDisplay(opt, optIndex);
                  })()
                ) : '—'
              ) : (
                currentItem.correct_answer || '—'
              )}
            </div>
          </div>}

          {/* Explanation */}
          {!isPAPI && currentItem.explanation && (
            <div>
              <div className={styles.reviewLabel}>
                {lang === 'en' ? 'Explanation' : 'Pembahasan'}
              </div>
              <div className={styles.reviewExplanation}>
                {currentItem.explanation}
              </div>
            </div>
          )}

          {/* Options Grid (IQ and WP) */}
          {(isIQ || isWP) && currentItem.options && (
            <div>
              <div className={styles.reviewLabel}>
                {lang === 'en' ? 'Options' : 'Pilihan'}
              </div>
              <div className={styles.optionsGrid}>
                {currentItem.options.map((opt, index) => {
                  const isCorrect = isIQ 
                    ? (opt.label === currentItem.correct_answer || opt.value === currentItem.correct_answer)
                    : (opt.score === 100);
                    
                  const isUserChoice = opt.label === currentItem.answer?.user_answer || opt.value === currentItem.answer?.user_answer;
                  
                  return (
                    <div
                      key={opt.label || opt.value}
                      style={{
                        padding: '12px 18px',
                        border: `3px solid ${isCorrect ? '#16a34a' : isUserChoice ? '#dc2626' : '#000'}`,
                        background: isCorrect ? '#dcfce7' : isUserChoice && !isCorrect ? '#fef2f2' : '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontWeight: 500,
                      }}
                    >
                      <span style={{
                        fontFamily: 'var(--font-headline)',
                        fontWeight: 900,
                        minWidth: 32,
                        textAlign: 'center',
                      }}>
                        {getOptionLetter(opt, index)}
                      </span>
                      <span>{getOptionText(opt)}</span>
                      {isCorrect && <span style={{ marginLeft: 'auto' }}>{lang === 'en' ? 'Correct' : 'Benar'}</span>}
                      {isUserChoice && !isCorrect && <span style={{ marginLeft: 'auto' }}>
                        {isWP && opt.score !== undefined ? `${lang === 'en' ? 'Selected' : 'Dipilih'} (${opt.score}/100)` : (lang === 'en' ? 'Selected' : 'Dipilih')}
                      </span>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.emptyState}>
          {lang === 'en' ? 'No questions to review.' : 'Tidak ada soal untuk direview.'}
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
        <span className={styles.progressText}>
          {currentIdx + 1} / {review.length}
        </span>
        <button
          className={styles.navBtn}
          onClick={() => setCurrentIdx(Math.min(review.length - 1, currentIdx + 1))}
          disabled={currentIdx >= review.length - 1}
        >
          {lang === 'en' ? 'Next' : 'Selanjutnya'} →
        </button>
      </div>
    </div>
  )
}
