'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/fetch-api'
import styles from './setup.module.css'

const STEPS = [
  { id: 1, title: 'Perusahaan', icon: 'domain', status: 'Nama' },
  { id: 2, title: 'Bahasa', icon: 'translate', status: 'Pilih' },
  { id: 3, title: 'Konfirmasi', icon: 'check_circle', status: 'Mulai' },
]

const TEST_OVERVIEW = [
  {
    type: 'working_principle',
    title: 'Working Principle Fitness',
    titleId: 'Kecocokan Prinsip Kerja',
    icon: 'work',
    questions: 12,
    time: '~15 menit',
    desc: '12 skenario workplace pilihan ganda untuk menilai keselarasan prinsip kerja Anda.',
    descEn: '12 multiple-choice workplace scenarios to assess your work principle alignment.',
  },
  {
    type: 'cognitive_iq',
    title: 'W-Cognitive IQ Ability',
    titleId: 'Tes Kemampuan IQ Kognitif',
    icon: 'psychology',
    questions: 40,
    time: '12 menit',
    desc: '40 soal pilihan ganda — Verbal, Numerical, Logical, Spatial. Timer ketat 12 menit.',
    descEn: '40 MCQ — Verbal, Numerical, Logical, Spatial. Strict 12-minute timer.',
  },
  {
    type: 'papi_kostick',
    title: 'PAPIKostick Ver 2',
    titleId: 'Tes Kepribadian PAPIKostick',
    icon: 'person',
    questions: 90,
    time: '25 menit',
    desc: '90 pasang pernyataan forced-choice untuk mengungkap profil kepribadian kerja Anda.',
    descEn: '90 forced-choice statement pairs revealing your work personality profile.',
  },
]

export default function AssessmentSetupPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [companyName, setCompanyName] = useState('')
  const [language, setLanguage] = useState<'id' | 'en'>('id')
  const [creating, setCreating] = useState(false)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)
  const [processingProgress, setProcessingProgress] = useState(0)

  // fake progress for starting
  useEffect(() => {
    if (creating) {
      setProcessingProgress(10)
      const interval = setInterval(() => {
        setProcessingProgress(p => {
          const next = p + Math.floor(Math.random() * 15)
          return next > 95 ? 95 : next
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [creating])

  const totalQuestions = TEST_OVERVIEW.reduce((sum, t) => sum + t.questions, 0)
  const totalTime = '~52 menit'

  const handleNextStep = () => {
    if (step < 3) setStep(step + 1)
  }

  const handlePrevStep = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleStartAssessment = async () => {
    setCreating(true)
    try {
      const data = await fetchApi<{ id: string }>('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionType: 'unified',
          language,
          companyName: companyName.trim() || undefined,
        }),
      })
      if (data?.id) {
        router.push(`/assessment/${data.id}`)
      } else {
        throw new Error('Gagal membuat sesi assessment')
      }
    } catch (err: unknown) {
      console.error('Failed to create assessment:', err)
      const errorMessage = err instanceof Error ? err.message : null
      setErrorModal({
        title: language === 'en' ? 'Failed' : 'Gagal',
        message: errorMessage || (language === 'en' ? 'Failed to create assessment session.' : 'Gagal membuat sesi assessment.'),
      })
      setCreating(false)
    }
  }

  return (
    <div className={styles.page}>
      {/* Error Modal */}
      {errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`}>error</span>
            <h2 className={styles.modalTitle}>{errorModal.title}</h2>
            <p className={styles.modalDesc}>{errorModal.message}</p>
            <button className={styles.modalBtn} onClick={() => setErrorModal(null)}>
              {language === 'en' ? 'OK' : 'Mengerti'}
            </button>
          </div>
        </div>
      )}

      {/* Starting Modal */}
      {creating && !errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCardCenter}>
            <h3 className={styles.modalTitleCenter}>
              {language === 'en' ? 'Preparing your assessment...' : 'Sedang menyiapkan assessment...'}
            </h3>
            <p className={styles.modalDescCenter}>
              {language === 'en' ? 'Generating specific scenarios for ' : 'Menyusun skenario khusus untuk '}
              {companyName ? <strong>{companyName}</strong> : 'kamu'}...
            </p>
            <div className={styles.progressBarWrapper}>
              <div className={styles.progressBarFill} style={{ width: `${processingProgress}%` }}></div>
            </div>
            <p className={styles.progressTextSmall}>{processingProgress}%</p>
            <div className={styles.processingPill}>
              {language === 'en' ? 'Loading...' : 'Memuat...'}
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.title}>
          {language === 'en' ? 'Assessment Setup' : 'Persiapan Assessment'}
        </div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Timeline */}
        <div className={styles.timeline}>
          <div className={styles.timelineLine} />
          <div
            className={styles.timelineActiveLine}
            style={{ width: `calc((${step - 1} / 2) * (100% - 80px))` }}
          />

          {STEPS.map((s) => {
            const isPast = step > s.id
            const isCurrent = step === s.id
            let circleClass = styles.stepCircle
            let iconOrNum: React.ReactNode = (
              <span className="material-symbols-outlined">{s.icon}</span>
            )

            if (isCurrent) {
              circleClass = `${styles.stepCircle} ${styles.stepCircleActive}`
            } else if (isPast) {
              circleClass = `${styles.stepCircle} ${styles.stepCircleDone}`
              iconOrNum = (
                <span className="material-symbols-outlined" style={{ color: '#000' }}>
                  check
                </span>
              )
            }

            return (
              <div key={s.id} className={styles.stepItem}>
                <div
                  className={circleClass}
                  style={isCurrent ? { boxShadow: '0 0 0 4px #fef08a' } : {}}
                >
                  {iconOrNum}
                </div>
                <div
                  className={`${styles.stepLabel} ${isCurrent ? styles.stepLabelActive : ''}`}
                >
                  <div>{s.title}</div>
                  <div>{s.status}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Step 1: Company Name */}
        {step === 1 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>
                {language === 'en' ? 'Company Name' : 'Nama Perusahaan'}
              </h2>
              <p className={styles.stepHeaderDesc}>
                {language === 'en'
                  ? 'Enter the company name to make Working Principle questions more relevant.'
                  : 'Masukkan nama perusahaan agar soal Prinsip Kerja lebih relevan.'}
              </p>
            </div>

            <div className={styles.neoCardOutline} style={{ borderColor: companyName ? '#10b981' : '#000' }}>
              <div className={styles.neoCardHeader}>
                <div>
                  <div className={styles.neoCardTitle}>
                    <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', verticalAlign: 'middle', marginRight: '0.5rem' }}>domain</span>
                    {language === 'en' ? 'Target Company' : 'Perusahaan Target'}
                  </div>
                  <div className={styles.neoCardDesc}>
                    {language === 'en'
                      ? 'This will be used to generate company-specific workplace scenarios.'
                      : 'Ini akan digunakan untuk membuat skenario kerja yang spesifik perusahaan.'}
                  </div>
                </div>
              </div>

              <input
                className={styles.neoInput}
                type="text"
                placeholder={language === 'en' ? 'e.g. Google, Tokopedia, Gojek...' : 'contoh: Google, Tokopedia, Gojek...'}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                maxLength={100}
                suppressHydrationWarning
              />
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>
                  {language === 'en' ? 'Back' : 'Kembali'}
                </button>
                <button
                  className={`${styles.btnNext} ${companyName.trim() ? styles.btnNextActive : ''}`}
                  disabled={!companyName.trim()}
                  onClick={handleNextStep}
                >
                  {language === 'en' ? 'Next' : 'Berikutnya'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Language Selection */}
        {step === 2 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>
                {language === 'en' ? 'Choose Language' : 'Pilih Bahasa'}
              </h2>
              <p className={styles.stepHeaderDesc}>
                {language === 'en'
                  ? 'Select the language for all assessment questions.'
                  : 'Pilih bahasa untuk semua soal assessment.'}
              </p>
            </div>

            <div className={styles.grid2}>
              <div
                className={`${styles.choiceBox} ${language === 'id' ? styles.choiceBoxActive : ''}`}
                onClick={() => setLanguage('id')}
              >
                <div className={styles.choiceIcon}>ID</div>
                <div className={styles.choiceContent}>
                  <div className={styles.choiceTitle}>Bahasa Indonesia</div>
                  <div className={styles.choiceDesc}>Soal dalam Bahasa Indonesia</div>
                </div>
                <div className={`${styles.radioCircle} ${language === 'id' ? styles.radioCircleActive : ''}`}>
                  {language === 'id' && <div className={styles.radioInner} />}
                </div>
              </div>

              <div
                className={`${styles.choiceBox} ${language === 'en' ? styles.choiceBoxActive : ''}`}
                onClick={() => setLanguage('en')}
              >
                <div className={styles.choiceIcon}>EN</div>
                <div className={styles.choiceContent}>
                  <div className={styles.choiceTitle}>English</div>
                  <div className={styles.choiceDesc}>Questions in English</div>
                </div>
                <div className={`${styles.radioCircle} ${language === 'en' ? styles.radioCircleActive : ''}`}>
                  {language === 'en' && <div className={styles.radioInner} />}
                </div>
              </div>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={handlePrevStep}>
                  {language === 'en' ? 'Back' : 'Kembali'}
                </button>
                <button
                  className={`${styles.btnNext} ${styles.btnNextActive}`}
                  onClick={handleNextStep}
                >
                  {language === 'en' ? 'Next' : 'Berikutnya'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>
                {language === 'en' ? 'Ready to Start?' : 'Siap Mulai?'}
              </h2>
              <p className={styles.stepHeaderDesc}>
                {language === 'en'
                  ? `You will take 3 tests in one session for ${companyName}.`
                  : `Anda akan mengerjakan 3 tes dalam 1 sesi untuk ${companyName}.`}
              </p>
            </div>

            {/* Summary Card */}
            <div className={styles.topSummaryGrid}>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">domain</span>
                  {language === 'en' ? 'Company' : 'Perusahaan'}
                </div>
                <div className={styles.summaryValue}>{companyName}</div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">translate</span>
                  {language === 'en' ? 'Language' : 'Bahasa'}
                </div>
                <div className={styles.summaryValue}>{language === 'id' ? 'Indonesia' : 'English'}</div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">quiz</span>
                  Total
                </div>
                <div className={styles.summaryValue}>{totalQuestions} soal</div>
                <div className={styles.summarySub}>{totalTime}</div>
              </div>
            </div>

            {/* Test Overview Cards */}
            <div className={styles.sectionLabel}>
              {language === 'en' ? 'Test Overview' : 'Ringkasan Tes'}
            </div>
            {TEST_OVERVIEW.map((test, i) => (
              <div key={test.type} className={styles.neoCardOutline} style={{ cursor: 'default' }}>
                <div className={styles.neoCardHeader}>
                  <div>
                    <div className={styles.neoCardTitle}>
                      <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', verticalAlign: 'middle', marginRight: '0.5rem' }}>{test.icon}</span>
                      {language === 'en' ? test.title : test.titleId}
                    </div>
                    <div className={styles.neoCardDesc}>
                      {language === 'en' ? test.descEn : test.desc}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                    <span className={styles.metaBadge}>{language === 'en' ? 'Questions' : 'Soal'}: {test.questions}</span>
                    <span className={styles.metaBadge}>{language === 'en' ? 'Time' : 'Waktu'}: {test.time}</span>
                  </div>
                </div>
                {i < TEST_OVERVIEW.length - 1 && (
                  <div style={{ textAlign: 'center', marginTop: '0.5rem', color: '#6b7280', fontWeight: 800, fontSize: '1.25rem' }}>
                    ↓
                  </div>
                )}
              </div>
            ))}

            {/* Warning */}
            <div className={styles.warningBox}>
              <span className="material-symbols-outlined">info</span>
              <div>
                {language === 'en'
                  ? 'Once started, you must complete all 3 tests in order. Make sure you have enough time.'
                  : 'Setelah dimulai, Anda harus menyelesaikan ketiga tes secara berurutan. Pastikan waktu Anda cukup.'}
              </div>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={handlePrevStep}>
                  {language === 'en' ? 'Back' : 'Kembali'}
                </button>
                <button
                  className={`${styles.btnNext} ${styles.btnNextActive}`}
                  onClick={handleStartAssessment}
                  disabled={creating}
                >
                  {creating
                    ? (language === 'en' ? 'Creating...' : 'Memproses...')
                    : (language === 'en' ? 'Start Assessment' : 'Mulai Assessment')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
