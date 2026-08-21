'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import styles from './jobs-setup.module.css'

interface JobListing {
  id?: string
  title?: string
  company?: string
  location?: string
  jobType?: string
  isRemote?: boolean
  salaryRange?: string
  description?: string
  requirements?: string[]
  applyUrl?: string
  source?: string
  matchScore?: number | null
  matchBreakdown?: unknown
}

const JOB_RESULTS_PER_PAGE = 10

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
]
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']
const MAX_FILE_SIZE = 5 * 1024 * 1024

export default function JobFinderPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [cvFile, setCvFile] = useState<File | null>(null)
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<JobListing[]>([])
  const [searched, setSearched] = useState(false)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)
  const [expandedJobs, setExpandedJobs] = useState<Record<string, boolean>>({})

  function toggleExpandJob(id: string) {
    setExpandedJobs(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function validateFile(file: File): string | null {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Format file tidak didukung. Gunakan: ${ALLOWED_EXTENSIONS.join(', ')}`
    }
    if (file.size > MAX_FILE_SIZE) {
      return `Ukuran file terlalu besar (${(file.size / 1024 / 1024).toFixed(1)}MB). Maksimal 5MB.`
    }
    return null
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const error = validateFile(file)
    if (error) {
      setErrorModal({ title: 'File Tidak Valid', message: error })
      e.target.value = ''
      return
    }
    setCvFile(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    const error = validateFile(file)
    if (error) {
      setErrorModal({ title: 'File Tidak Valid', message: error })
      return
    }
    setCvFile(file)
  }

  function removeFile() {
    setCvFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleSearch() {
    if (!query.trim()) return
    setSearching(true)
    setSearched(true)

    try {
      // If CV file provided, extract text first
      let cvText = ''
      if (cvFile) {
        const formData = new FormData()
        formData.append('file', cvFile)
        const extractRes = await fetch('/api/resumes/extract', { method: 'POST', body: formData })
        const extractJson = await extractRes.json()
        cvText = extractJson.data?.extractedText || ''
      }

      const res = await fetch('/api/jobs/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          location: location.trim() || undefined,
          cvText: cvText || undefined,
        }),
      })
      const json = await res.json()
      setResults(json.data || [])
    } catch (err: unknown) {
      console.error('Job search failed:', err)
      const message = err instanceof Error ? err.message : 'Pencarian gagal.'
      setErrorModal({ title: 'Gagal', message })
    } finally {
      setSearching(false)
    }
  }

  const fileIcon = cvFile?.type === 'application/pdf' ? 'description'
    : cvFile?.type?.startsWith('image/') ? 'image' : 'article'

  return (
    <div className={styles.page}>
      {/* Error Modal */}
      {errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`}>error</span>
            <h2 className={styles.modalTitle}>{errorModal.title}</h2>
            <p className={styles.modalDesc}>{errorModal.message}</p>
            <button className={styles.modalBtn} onClick={() => setErrorModal(null)}>Mengerti</button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <Link
          href="/jobs/tracker"
          style={{
            position: 'absolute', left: '1.5rem',
            padding: '0.4rem 0.8rem', border: '2px solid #000', borderRadius: '6px',
            fontWeight: 800, fontSize: '0.8rem', color: '#000', textDecoration: 'none',
            background: '#fff', boxShadow: '2px 2px 0 0 #000', transition: 'all 0.2s',
          }}
        >
          Job Tracker
        </Link>
        <div className={styles.title}>Job Finder</div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={styles.container}>
        <div className={styles.stepHeader}>
          <h2 className={styles.stepHeaderTitle}>Cari Lowongan & Match Score</h2>
          <p className={styles.stepHeaderDesc}>
            Upload CV Anda untuk mendapatkan match score terhadap lowongan. Pencarian tanpa CV juga bisa.
          </p>
        </div>

        {/* CV Upload (Optional) */}
        <div
          className={styles.neoCardOutline}
          style={{ borderColor: cvFile ? '#10b981' : '#000', cursor: cvFile ? 'default' : 'pointer' }}
          onClick={() => !cvFile && fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />

          {!cvFile ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2.5rem', color: '#6b7280' }}>cloud_upload</span>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginTop: '0.5rem', color: '#000' }}>
                Upload CV (Opsional)
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#6b7280', marginTop: '0.25rem' }}>
                PDF, DOCX, DOC, PNG, JPG — Maks 5MB
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>{fileIcon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: '#000' }}>{cvFile.name}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280' }}>
                  {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile() }}
                style={{
                  background: '#ef4444', color: '#fff', border: '2px solid #000',
                  borderRadius: '8px', padding: '0.5rem 0.75rem', fontWeight: 800,
                  cursor: 'pointer', boxShadow: '2px 2px 0 0 #000',
                }}
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Search Form */}
        <div className={styles.neoCardOutline} style={{ cursor: 'default' }}>
          <div className={styles.neoCardHeader}>
            <div>
              <div className={styles.neoCardTitle}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', verticalAlign: 'middle', marginRight: '0.5rem' }}>search</span>
                Pencarian Lowongan
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
            <div>
              <label style={{ fontWeight: 800, fontSize: '0.875rem', color: '#000', display: 'block', marginBottom: '0.5rem' }}>
                Posisi / Keyword *
              </label>
              <input
                className={styles.neoTextarea}
                style={{ minHeight: 'auto', height: '48px', resize: 'none' }}
                placeholder="contoh: Frontend Developer, Data Analyst..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontWeight: 800, fontSize: '0.875rem', color: '#000', display: 'block', marginBottom: '0.5rem' }}>
                Lokasi (opsional)
              </label>
              <input
                className={styles.neoTextarea}
                style={{ minHeight: 'auto', height: '48px', resize: 'none' }}
                placeholder="contoh: Jakarta, Remote..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Search Button */}
        <div className={styles.bottomNav}>
          <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
            <button className={styles.btnBack} onClick={() => window.history.back()}>Kembali</button>
            <button
              className={`${styles.btnNext} ${query.trim() ? styles.btnNextActive : ''}`}
              disabled={!query.trim() || searching}
              onClick={handleSearch}
            >
              {searching ? 'Mencari...' : 'Cari Lowongan'}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {searching && (
          <div
            className={styles.jobSavedCard}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '3rem',
              textAlign: 'center',
              borderStyle: 'dashed',
              cursor: 'default',
              marginTop: '2rem'
            }}
          >
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              border: '4px solid #f3f4f6',
              borderTop: '4px solid #000',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '1.25rem'
            }} />
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#000' }}>
              Lagi otw nyari loker buat kamu, bentar ya...
            </div>
          </div>
        )}

        {/* Results */}
        {searched && !searching && (
          <div style={{ marginTop: '2rem' }}>
            <div className={styles.sectionLabel}>
              {results.length > 0
                ? `${results.length} Lowongan Ditemukan`
                : 'Tidak ada lowongan ditemukan'}
            </div>

            {results.map((job: JobListing, i: number) => (
              <div key={i} className={styles.jobSavedCard}>
                <div className={styles.jobTitleRow}>
                  <div className={styles.jobTitle}>{job.title}</div>
                  {job.matchScore != null && (
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      background: job.matchScore >= 70 ? '#dcfce7' : '#fef9c3',
                      border: `2px solid ${job.matchScore >= 70 ? '#16a34a' : '#eab308'}`,
                      borderRadius: '999px',
                      fontWeight: 800,
                      fontSize: '0.875rem',
                      color: job.matchScore >= 70 ? '#16a34a' : '#92400e',
                    }}>
                      {Math.round(job.matchScore)}% Match
                    </span>
                  )}
                </div>
                <div className={styles.jobCompany}>{job.company} • {job.location}</div>

                {/* Job Type & Salary */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  {job.jobType && (
                    <span style={{
                      padding: '0.2rem 0.6rem', background: '#eff6ff',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.75rem', color: '#1d4ed8',
                    }}>
                      {job.jobType}
                    </span>
                  )}
                  {job.isRemote && (
                    <span style={{
                      padding: '0.2rem 0.6rem', background: '#fef2f2',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.75rem', color: '#dc2626',
                    }}>
                      Remote
                    </span>
                  )}
                  {job.salaryRange && (
                    <span style={{
                      padding: '0.2rem 0.6rem', background: '#f0fdf4',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.75rem', color: '#16a34a',
                    }}>
                      {job.salaryRange}
                    </span>
                  )}
                  {job.datePosted && (
                    <span style={{
                      padding: '0.2rem 0.6rem', background: '#fef9c3',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.75rem', color: '#854d0e',
                    }}>
                      Diposting: {job.datePosted}
                    </span>
                  )}
                  {job.source && (
                    <span style={{
                      padding: '0.2rem 0.6rem', background: '#f5f5f5',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.75rem', color: '#6b7280',
                    }}>
                      {job.source}
                    </span>
                  )}
                </div>

                {job.emails && (
                  <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#4b5563', marginBottom: '0.75rem' }}>
                    Email Kontak: <span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '0.1rem 0.3rem', border: '1px solid #000', borderRadius: '4px' }}>{job.emails}</span>
                  </div>
                )}

                {job.description && (
                  <div style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.5, marginBottom: '0.75rem', whiteSpace: 'pre-wrap' }}>
                    {expandedJobs[job.externalId]
                      ? job.description
                      : `${job.description.substring(0, 200)}${job.description.length > 200 ? '...' : ''}`}
                    {job.description.length > 200 && (
                      <button
                        onClick={() => toggleExpandJob(job.externalId)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          cursor: 'pointer',
                          fontWeight: 800,
                          marginLeft: '0.5rem',
                          padding: 0,
                          textDecoration: 'underline',
                          fontSize: '0.875rem'
                        }}
                      >
                        {expandedJobs[job.externalId] ? 'Sembunyikan' : 'Selengkapnya'}
                      </button>
                    )}
                  </div>
                )}

                {/* Requirements */}
                {job.requirements && job.requirements.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                    {job.requirements.slice(0, 5).map((req: string, ri: number) => (
                      <span key={ri} className={styles.skillPill}>{req}</span>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {job.applyUrl && job.applyUrl !== '#' && (
                    <a
                      href={job.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#000', color: '#fff',
                        border: '2px solid #000', borderRadius: '6px',
                        fontWeight: 800, fontSize: '0.875rem',
                        textDecoration: 'none', display: 'inline-block',
                        boxShadow: '3px 3px 0 0 #6b7280',
                        transition: 'all 0.2s',
                      }}
                    >
                      Apply
                    </a>
                  )}
                  <button
                    onClick={async (e) => {
                      const btn = e.currentTarget
                      btn.disabled = true
                      btn.textContent = 'Menyimpan...'
                      try {
                        const res = await fetch('/api/jobs', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            externalId: job.externalId,
                            title: job.title,
                            company: job.company,
                            location: job.location,
                            jobType: job.jobType,
                            description: job.description,
                            requirements: job.requirements,
                            salaryRange: job.salaryRange,
                            applyUrl: job.applyUrl,
                            source: job.source,
                            matchScore: job.matchScore,
                            matchBreakdown: job.matchBreakdown,
                          }),
                        })
                        if (res.ok) {
                          btn.textContent = 'Tersimpan!'
                          btn.style.background = '#dcfce7'
                          btn.style.color = '#16a34a'
                          btn.style.borderColor = '#16a34a'
                        } else {
                          btn.textContent = 'Gagal'
                          btn.disabled = false
                          setTimeout(() => { btn.textContent = 'Simpan' }, 2000)
                        }
                      } catch {
                        btn.textContent = 'Gagal'
                        btn.disabled = false
                        setTimeout(() => { btn.textContent = 'Simpan' }, 2000)
                      }
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#fff', color: '#000',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.875rem',
                      cursor: 'pointer',
                      boxShadow: '3px 3px 0 0 #000',
                      transition: 'all 0.2s',
                    }}
                  >
                    Simpan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
