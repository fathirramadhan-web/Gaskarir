'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './setup.module.css'

const INDUSTRIES = [
  { value: 'technology', label: 'Teknologi', emoji: '💻' },
  { value: 'finance', label: 'Keuangan', emoji: '💰' },
  { value: 'healthcare', label: 'Kesehatan', emoji: '🏥' },
  { value: 'education', label: 'Pendidikan', emoji: '📚' },
  { value: 'creative', label: 'Kreatif', emoji: '🎨' },
  { value: 'legal', label: 'Hukum', emoji: '⚖️' },
  { value: 'engineering', label: 'Teknik', emoji: '🔧' },
  { value: 'marketing', label: 'Pemasaran', emoji: '📣' },
  { value: 'hospitality', label: 'Perhotelan', emoji: '🏨' },
]

const STEPS = [
  { title: 'Pilih Industri', desc: 'Bidang karir apa yang ingin kamu latih?' },
  { title: 'Detail Posisi', desc: 'Beritahu kami tentang posisi yang kamu lamar.' },
  { title: 'Upload CV', desc: 'Unggah CV-mu untuk pertanyaan yang lebih relevan.' },
  { title: 'Konfirmasi', desc: 'Review pengaturan interview kamu.' },
]

export default function SetupWizardPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [industry, setIndustry] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [seniorityLevel, setSeniorityLevel] = useState('junior')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const canNext =
    (step === 0 && industry) ||
    (step === 1 && jobTitle) ||
    step === 2 ||
    step === 3

  const handleStart = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          companyName,
          industry,
          seniorityLevel,
          jobDescription,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      // Generate questions
      await fetch(`/api/interviews/${data.data.id}/questions`, { method: 'POST' })

      router.push(`/interview/${data.data.id}`)
    } catch (err) {
      console.error(err)
      // Fallback for demo when Supabase is not connected
      router.push('/interview/demo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <nav className={styles.topBar}>
        <span className={styles.brand}>LATVIEW</span>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined">close</span>
          Batal
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Progress */}
        <div className={styles.progress}>
          {STEPS.map((_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                className={
                  i < step ? styles.stepDotDone : i === step ? styles.stepDotActive : styles.stepDotInactive
                }
              >
                {i < step ? '✓' : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={styles.stepLine} />}
            </div>
          ))}
        </div>

        {/* Step Card */}
        <div className={styles.stepCard}>
          <h2 className={styles.stepTitle}>{STEPS[step].title}</h2>
          <p className={styles.stepDesc}>{STEPS[step].desc}</p>

          {/* Step 0: Industry Picker */}
          {step === 0 && (
            <div className={styles.industryGrid}>
              {INDUSTRIES.map((ind) => (
                <div
                  key={ind.value}
                  className={industry === ind.value ? styles.industryCardActive : styles.industryCard}
                  onClick={() => setIndustry(ind.value)}
                >
                  <span className={styles.industryEmoji}>{ind.emoji}</span>
                  <span className={styles.industryLabel}>{ind.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Step 1: Job Details */}
          {step === 1 && (
            <div className={styles.form}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Posisi / Jabatan</label>
                <input
                  className={styles.input}
                  placeholder="e.g. Software Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Nama Perusahaan (opsional)</label>
                <input
                  className={styles.input}
                  placeholder="e.g. Tokopedia"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Level Senioritas</label>
                <select className={styles.select} value={seniorityLevel} onChange={(e) => setSeniorityLevel(e.target.value)}>
                  <option value="intern">Intern / Magang</option>
                  <option value="junior">Junior / Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead / Principal</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Deskripsi Pekerjaan (opsional)</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Tempel deskripsi pekerjaan di sini..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 2: Resume Upload */}
          {step === 2 && (
            <div className={styles.uploadZone}>
              <span className={`material-symbols-outlined ${styles.uploadIcon}`}>upload_file</span>
              <p className={styles.uploadText}>Drag &amp; drop atau klik untuk upload</p>
              <p className={styles.uploadHint}>PDF, DOCX — Maks. 5MB</p>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <div className={styles.form}>
              <div style={{ background: 'var(--surface-container-low)', border: '4px solid #000', padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <p className={styles.label}>Industri</p>
                    <p style={{ fontWeight: 700, fontFamily: 'var(--font-headline)', textTransform: 'capitalize', fontSize: '1.125rem' }}>{industry}</p>
                  </div>
                  <div>
                    <p className={styles.label}>Posisi</p>
                    <p style={{ fontWeight: 700, fontFamily: 'var(--font-headline)', fontSize: '1.125rem' }}>{jobTitle}</p>
                  </div>
                  <div>
                    <p className={styles.label}>Perusahaan</p>
                    <p style={{ fontWeight: 700, fontFamily: 'var(--font-headline)', fontSize: '1.125rem' }}>{companyName || '—'}</p>
                  </div>
                  <div>
                    <p className={styles.label}>Level</p>
                    <p style={{ fontWeight: 700, fontFamily: 'var(--font-headline)', textTransform: 'capitalize', fontSize: '1.125rem' }}>{seniorityLevel}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step Navigation */}
          <div className={styles.stepNav}>
            {step > 0 && (
              <button className={styles.prevBtn} onClick={() => setStep(step - 1)}>
                ← Kembali
              </button>
            )}
            {step < 3 ? (
              <button
                className={styles.nextBtn}
                disabled={!canNext}
                onClick={() => setStep(step + 1)}
                style={{ opacity: canNext ? 1 : 0.4 }}
              >
                Lanjut →
              </button>
            ) : (
              <button
                className={styles.nextBtn}
                onClick={handleStart}
                disabled={loading}
              >
                {loading ? 'Memulai...' : 'Mulai Interview →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
