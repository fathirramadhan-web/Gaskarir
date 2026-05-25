'use client'

import { useState, useEffect } from 'react'
import { use } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { LoadingResult } from '@/components/loading-result'
import styles from './result.module.css'

type SectionFeedback = {
  section: string
  score: number
  feedback: string
  suggestions?: string[]
}

type CVAnalysis = {
  ats_score?: number
  keyword_score?: number
  format_score?: number
  section_feedback?: SectionFeedback[]
  suggestions?: string[]
  matched_keywords?: string[]
  missing_keywords?: string[]
  file_name?: string
}

export default function CVAnalyzeResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [analysis, setAnalysis] = useState<CVAnalysis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/cv/analyses/${id}`)
        const json = await res.json()
        setAnalysis(json.data)
      } catch (err) {
        console.error('Failed to load analysis:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <LoadingResult
        title="Lagi ngecek hasil CV..."
        subtitle="Bentar ya, insight CV kamu lagi disusun biar gampang dipahami."
        actionHref="/dashboard"
      />
    )
  }

  if (!analysis) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>Analisis tidak ditemukan.</div>
      </div>
    )
  }

  const atsScore = analysis.ats_score || 0
  const keywordScore = analysis.keyword_score || 0
  const formatScore = analysis.format_score || 0
  const sectionFeedback = analysis.section_feedback || []
  const suggestions = analysis.suggestions || []
  const matched = analysis.matched_keywords || []
  const missing = analysis.missing_keywords || []

  function getScoreColor(score: number) {
    if (score >= 80) return '#16a34a'
    if (score >= 60) return '#eab308'
    if (score >= 40) return '#f97316'
    return '#dc2626'
  }

  function getScoreLabel(score: number) {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Needs Work'
    return 'Poor'
  }

  return (
    <div className={styles.page}>
      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.brand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Image src="/gaskarir-logo.png" alt="GasKarir" width={48} height={48} style={{ border: '2px solid #000', borderRadius: '8px', boxShadow: '2px 2px 0 0 #000', objectFit: 'cover' }} />
          GasKarir
        </div>
        <Link href="/dashboard" className={styles.backBtn}>
          <span className="material-symbols-outlined">arrow_back</span>
          Dashboard
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Hero Score */}
        <div className={styles.heroCard}>
          <div className={styles.heroTitle}>ATS Score</div>
          <div className={styles.heroScore} style={{ color: getScoreColor(atsScore) }}>
            {Math.round(atsScore)}
          </div>
          <div className={styles.heroLabel} style={{ color: getScoreColor(atsScore) }}>
            {getScoreLabel(atsScore)}
          </div>
          <div className={styles.heroFile}>
            {analysis.file_name}
          </div>
        </div>

        {/* Score Breakdown */}
        <div className={styles.scoreGrid}>
          <div className={styles.scoreCard}>
            <div className={styles.scoreCardLabel}>Keyword Score</div>
            <div className={styles.scoreCardValue} style={{ color: getScoreColor(keywordScore) }}>
              {Math.round(keywordScore)}%
            </div>
            <div className={styles.scoreBar}>
              <div className={styles.scoreBarFill} style={{ width: `${keywordScore}%`, background: getScoreColor(keywordScore) }} />
            </div>
          </div>
          <div className={styles.scoreCard}>
            <div className={styles.scoreCardLabel}>Format Score</div>
            <div className={styles.scoreCardValue} style={{ color: getScoreColor(formatScore) }}>
              {Math.round(formatScore)}%
            </div>
            <div className={styles.scoreBar}>
              <div className={styles.scoreBarFill} style={{ width: `${formatScore}%`, background: getScoreColor(formatScore) }} />
            </div>
          </div>
        </div>

        {/* Keywords */}
        <div className={styles.sectionCard}>
          <h3 className={styles.sectionTitle}>Keywords</h3>
          {matched.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <div className={styles.keywordLabel}>Matched Keywords</div>
              <div className={styles.keywordGrid}>
                {matched.map((k: string) => (
                  <span key={k} className={styles.keywordPillGreen}>{k}</span>
                ))}
              </div>
            </div>
          )}
          {missing.length > 0 && (
            <div>
              <div className={styles.keywordLabel}>Missing Keywords</div>
              <div className={styles.keywordGrid}>
                {missing.map((k: string) => (
                  <span key={k} className={styles.keywordPillRed}>{k}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section Feedback */}
        {sectionFeedback.length > 0 && (
          <div className={styles.sectionCard}>
            <h3 className={styles.sectionTitle}>Section Feedback</h3>
            {sectionFeedback.map((sec, i) => (
              <div key={i} className={styles.feedbackItem}>
                <div className={styles.feedbackHeader}>
                  <span className={styles.feedbackSection}>{sec.section}</span>
                  <span className={styles.feedbackScore} style={{ color: getScoreColor(sec.score) }}>
                    {sec.score}/100
                  </span>
                </div>
                <p className={styles.feedbackText}>{sec.feedback}</p>
                {sec.suggestions && sec.suggestions.length > 0 && (
                  <ul className={styles.feedbackSuggestions}>
                    {sec.suggestions.map((s: string, j: number) => (
                      <li key={j}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className={styles.sectionCard}>
            <h3 className={styles.sectionTitle}>Saran Perbaikan</h3>
            <ul className={styles.suggestionList}>
              {suggestions.map((s: string, i: number) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className={styles.actionGroup}>
          <Link href="/cv" className={styles.actionBtn}>
            Analisis Lagi
          </Link>
          <Link href="/cv/builder" className={styles.actionBtnPrimary}>
            Buat CV Baru
          </Link>
        </div>
      </div>
    </div>
  )
}
