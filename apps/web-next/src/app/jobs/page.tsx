'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import styles from './jobs-setup.module.css'
import { fetchApi } from '@/lib/fetch-api'

interface JobListing {
  id?: string
  externalId?: string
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
  datePosted?: string
  emails?: string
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
  const [visibleCount, setVisibleCount] = useState(JOB_RESULTS_PER_PAGE)
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [savedResumes, setSavedResumes] = useState<{ id: string; file_name: string; extracted_text?: string }[]>([])
  const [useSavedResumeId, setUseSavedResumeId] = useState<string>('')
  const [coverLetter, setCoverLetter] = useState<{ title: string; text: string } | null>(null)
  const [generatingLetterFor, setGeneratingLetterFor] = useState<string>('')
  const [savedSearches, setSavedSearches] = useState<SavedSearchRow[]>([])
  const [checkingSearchId, setCheckingSearchId] = useState<string>('')
  const [breakdownJob, setBreakdownJob] = useState<string>('')

  interface SavedSearchRow {
    id: string
    query: string
    location: string | null
    new_count: number
    last_run_at: string | null
  }

  // Sort: match score desc first (null last), then original order
  const sortedResults = [...results].sort((a, b) => {
    if (a.matchScore != null && b.matchScore != null) return b.matchScore - a.matchScore
    if (a.matchScore != null) return -1
    if (b.matchScore != null) return 1
    return 0
  })

  // Filter chips (client-side)
  const typeOptions: string[] = ['all', ...Array.from(new Set(sortedResults.map(j => j.jobType).filter((t): t is string => !!t)))]
  const filteredResults = typeFilter === 'all'
    ? sortedResults
    : sortedResults.filter(j => j.jobType === typeFilter)
  const visibleResults = filteredResults.slice(0, visibleCount)

  function toggleExpandJob(id: string) {
    setExpandedJobs(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function getCvTextForLetter(): string {
    if (cvFile) return '' // handled by caller via extract flow
    const saved = savedResumes.find(r => r.id === useSavedResumeId)
    return saved?.extracted_text || ''
  }

  async function handleCoverLetter(job: JobListing, i: number) {
    const key = job.externalId || String(i)
    setGeneratingLetterFor(key)
    try {
      let cvText = getCvTextForLetter()
      if (cvFile) {
        const formData = new FormData()
        formData.append('file', cvFile)
        const extractJson = await fetchApi<{ extractedText?: string }>('/api/resumes/extract', { method: 'POST', body: formData })
        cvText = extractJson?.extractedText || ''
      }
      const json = await fetchApi<{ content: string }>('/api/jobs/cover-letter', {
        method: 'POST',
        body: JSON.stringify({
          cvText,
          jobTitle: job.title || 'Posisi',
          company: job.company,
          jobDescription: job.description,
        }),
      })
      setCoverLetter({ title: `${job.title} — ${job.company || ''}`, text: json?.content || '' })
    } catch (err: unknown) {
      setErrorModal({ title: 'Gagal', message: err instanceof Error ? err.message : 'Gagal membuat surat lamaran.' })
    } finally {
      setGeneratingLetterFor('')
    }
  }

  // Load saved resumes once (for "use saved CV" option)
  useEffect(() => {
    fetchApi<{ id: string; file_name: string; extracted_text?: string }[]>('/api/resumes')
      .then(data => setSavedResumes(Array.isArray(data) ? data.filter(r => r.extracted_text) : []))
      .catch(() => {})
    loadSavedSearches()
  }, [])

  function loadSavedSearches() {
    fetchApi<SavedSearchRow[]>('/api/jobs/saved-searches')
      .then(data => setSavedSearches(Array.isArray(data) ? data : []))
      .catch(() => {})
  }

  async function handleSaveSearch() {
    try {
      await fetchApi('/api/jobs/saved-searches', {
        method: 'POST',
        body: JSON.stringify({ query: query.trim(), location: location.trim() }),
      })
      loadSavedSearches()
    } catch (err: unknown) {
      setErrorModal({ title: 'Gagal', message: err instanceof Error ? err.message : 'Gagal simpan pencarian.' })
    }
  }

  async function handleCheckSearch(id: string) {
    setCheckingSearchId(id)
    try {
      const json = await fetchApi<{ total: number; newCount: number; firstRun: boolean }>(`/api/jobs/saved-searches/${id}/check`, { method: 'POST' })
      setErrorModal({
        title: 'Hasil Cek',
        message: json.firstRun
          ? `Baseline tersimpan: ${json.total} lowongan. Cek berikutnya akan hitung yang baru.`
          : `${json.newCount} lowongan baru (dari ${json.total} total).`,
      })
      loadSavedSearches()
    } catch (err: unknown) {
      setErrorModal({ title: 'Gagal', message: err instanceof Error ? err.message : 'Gagal cek pencarian.' })
    } finally {
      setCheckingSearchId('')
    }
  }

  async function handleDeleteSearch(id: string) {
    try {
      await fetchApi(`/api/jobs/saved-searches/${id}`, { method: 'DELETE' })
      setSavedSearches(prev => prev.filter(s => s.id !== id))
    } catch {}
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
    setVisibleCount(JOB_RESULTS_PER_PAGE)
    setTypeFilter('all')
    setSavedIds(new Set())

    try {
      // If CV file provided, extract text first; else use saved resume text
      let cvText = ''
      if (cvFile) {
        const formData = new FormData()
        formData.append('file', cvFile)
        const extractJson = await fetchApi<{ extractedText?: string }>('/api/resumes/extract', { method: 'POST', body: formData })
        cvText = extractJson?.extractedText || ''
      } else if (useSavedResumeId) {
        const saved = savedResumes.find(r => r.id === useSavedResumeId)
        cvText = saved?.extracted_text || ''
      }

      const json = await fetchApi<{ data?: JobListing[] } | JobListing[]>('/api/jobs/search', {
        method: 'POST',
        body: JSON.stringify({
          query: query.trim(),
          location: location.trim() || undefined,
          cvText: cvText || undefined,
        }),
      })
      setResults(Array.isArray(json) ? json : (json as { data?: JobListing[] }).data || [])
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

      {/* Cover Letter Modal */}
      {coverLetter && (
        <div className={styles.modalOverlay} onClick={() => setCoverLetter(null)}>
          <div className={styles.modalContent} style={{ maxWidth: '560px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`} style={{ color: '#2563eb' }}>mail</span>
            <h2 className={styles.modalTitle} style={{ fontSize: '1.1rem' }}>{coverLetter.title}</h2>
            <div
              style={{
                textAlign: 'left', whiteSpace: 'pre-wrap', fontSize: '0.9rem', lineHeight: 1.6,
                color: '#000', background: '#fff', border: '2px solid #000', borderRadius: '8px',
                padding: '1rem 1.25rem', maxHeight: '50vh', overflowY: 'auto', margin: '0.75rem 0',
              }}
            >
              {coverLetter.text}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className={styles.modalBtn}
                onClick={() => navigator.clipboard.writeText(coverLetter.text).then(() => {
                  const btn = document.activeElement as HTMLButtonElement
                  if (btn) btn.textContent = 'Tersalin!'
                  setTimeout(() => { if (btn) btn.textContent = 'Copy Surat' }, 1500)
                })}
              >
                Copy Surat
              </button>
              <button className={styles.modalBtn} onClick={() => setCoverLetter(null)}>Tutup</button>
            </div>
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

        {/* Saved resume picker (only when no file uploaded) */}
        {!cvFile && savedResumes.length > 0 && (
          <div className={styles.neoCardOutline} style={{ cursor: 'default', padding: '1rem 1.25rem' }}>
            <label style={{ fontWeight: 800, fontSize: '0.875rem', color: '#000', display: 'block', marginBottom: '0.5rem' }}>
              Pakai CV tersimpan
            </label>
            <select
              value={useSavedResumeId}
              onChange={e => setUseSavedResumeId(e.target.value)}
              style={{
                width: '100%', padding: '0.6rem', border: '2px solid #000',
                borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', background: '#fff',
              }}
            >
              <option value="">— Tidak pakai CV —</option>
              {savedResumes.map(r => (
                <option key={r.id} value={r.id}>{r.file_name}</option>
              ))}
            </select>
          </div>
        )}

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
          {query.trim() && !searching && (
            <button
              onClick={handleSaveSearch}
              style={{
                padding: '0.45rem 1rem', background: '#fff', color: '#000',
                border: '2px solid #000', borderRadius: '8px',
                fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer',
                boxShadow: '2px 2px 0 0 #000', whiteSpace: 'nowrap',
              }}
            >
              Simpan Pencarian
            </button>
          )}
        </div>

        {/* Saved Searches Panel */}
        {savedSearches.length > 0 && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className={styles.sectionLabel}>Pencarian Tersimpan</div>
            {savedSearches.map(s => (
              <div key={s.id} className={styles.neoCardOutline} style={{ cursor: 'default', padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '160px' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#000' }}>
                    {s.query}{s.location ? ` — ${s.location}` : ''}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 700 }}>
                    {s.last_run_at ? `Cek terakhir: ${new Date(s.last_run_at).toLocaleDateString('id-ID')}` : 'Belum pernah dicek'}
                    {s.new_count > 0 && ` — ${s.new_count} BARU`}
                  </div>
                </div>
                {s.new_count > 0 && (
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.6rem',
                    borderRadius: '999px', background: '#dcfce7', color: '#15803d',
                    border: '2px solid #16a34a',
                  }}>{s.new_count} baru</span>
                )}
                <button
                  onClick={() => handleCheckSearch(s.id)}
                  disabled={checkingSearchId === s.id}
                  style={{
                    padding: '0.4rem 0.9rem', background: '#000', color: '#fff',
                    border: '2px solid #000', borderRadius: '8px',
                    fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer',
                  }}
                >
                  {checkingSearchId === s.id ? 'Mengecek...' : 'Cek Baru'}
                </button>
                <button
                  onClick={() => handleDeleteSearch(s.id)}
                  aria-label="Hapus pencarian"
                  style={{
                    width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#fff', border: '2px solid #000', borderRadius: '8px', cursor: 'pointer',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>delete</span>
                </button>
              </div>
            ))}
          </div>
        )}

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
                ? `${filteredResults.length} Lowongan Ditemukan`
                : 'Tidak ada lowongan ditemukan'}
            </div>

            {/* Type filter chips */}
            {results.length > 0 && typeOptions.length > 2 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {typeOptions.map(tp => (
                  <button
                    key={tp}
                    onClick={() => { setTypeFilter(tp); setVisibleCount(JOB_RESULTS_PER_PAGE) }}
                    style={{
                      padding: '0.3rem 0.9rem',
                      background: typeFilter === tp ? '#000' : '#fff',
                      color: typeFilter === tp ? '#fff' : '#000',
                      border: '2px solid #000',
                      borderRadius: '999px',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      boxShadow: typeFilter === tp ? '2px 2px 0 0 #6b7280' : '2px 2px 0 0 #000',
                    }}
                  >
                    {tp === 'all' ? 'Semua' : tp}
                  </button>
                ))}
              </div>
            )}

            {visibleResults.map((job: JobListing, i: number) => (
              <div key={i} className={styles.jobSavedCard}>
                <div className={styles.jobTitleRow}>
                  <div className={styles.jobTitle}>{job.title}</div>
                  {job.matchScore != null && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={() => setBreakdownJob(breakdownJob === (job.externalId || String(i)) ? '' : (job.externalId || String(i) as string))}
                      style={{
                        padding: '0.25rem 0.75rem',
                        background: job.matchScore >= 70 ? '#dcfce7' : '#fef9c3',
                        border: `2px solid ${job.matchScore >= 70 ? '#16a34a' : '#eab308'}`,
                        borderRadius: '999px',
                        fontWeight: 800,
                        fontSize: '0.875rem',
                        color: job.matchScore >= 70 ? '#16a34a' : '#92400e',
                        cursor: 'pointer',
                      }}
                    >
                      {Math.round(job.matchScore)}% Match
                    </span>
                  )}
                </div>

                {/* Match breakdown detail */}
                {breakdownJob === (job.externalId || String(i)) && (() => {
                  const bd = job.matchBreakdown as { skillsMatch?: number; experienceMatch?: number; educationMatch?: number; matchedSkills?: string[]; missingSkills?: string[] } | null | undefined
                  if (!bd) return (
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 700, marginBottom: '0.5rem' }}>
                      Detail rincian tidak tersedia untuk lowongan ini.
                    </div>
                  )
                  return (
                    <div style={{ background: '#f9fafb', border: '2px dashed #9ca3af', borderRadius: '8px', padding: '0.6rem 0.9rem', marginBottom: '0.5rem' }}>
                      {[['Skill', bd.skillsMatch], ['Pengalaman', bd.experienceMatch], ['Pendidikan', bd.educationMatch]].map(([label, v]) => (
                        typeof v === 'number' && (
                          <div key={String(label)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <div style={{ width: '90px', fontWeight: 700, fontSize: '0.7rem', color: '#374151' }}>{label}</div>
                            <div style={{ flex: 1, height: '8px', background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                              <div style={{ width: `${Math.min(v, 100)}%`, height: '100%', background: v >= 70 ? '#16a34a' : '#eab308' }} />
                            </div>
                            <div style={{ width: '34px', fontWeight: 800, fontSize: '0.7rem', textAlign: 'right' }}>{Math.round(v)}%</div>
                          </div>
                        )
                      ))}
                      {Array.isArray(bd.matchedSkills) && bd.matchedSkills.length > 0 && (
                        <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          {bd.matchedSkills.slice(0, 8).map((s, si) => (
                            <span key={si} style={{ fontSize: '0.65rem', fontWeight: 800, padding: '0.1rem 0.45rem', borderRadius: '999px', background: '#dcfce7', color: '#15803d', border: '1px solid #16a34a' }}>{s}</span>
                          ))}
                        </div>
                      )}
                      {Array.isArray(bd.missingSkills) && bd.missingSkills.length > 0 && (
                        <div style={{ marginTop: '0.3rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          {bd.missingSkills.slice(0, 6).map((s, si) => (
                            <span key={si} style={{ fontSize: '0.65rem', fontWeight: 800, padding: '0.1rem 0.45rem', borderRadius: '999px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #dc2626' }}>{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })()}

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
                    {expandedJobs[job.externalId || String(i)]
                      ? job.description
                      : `${job.description.substring(0, 200)}${job.description.length > 200 ? '...' : ''}`}
                    {job.description.length > 200 && (
                      <button
                        onClick={() => toggleExpandJob(job.externalId || String(i))}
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
                        {expandedJobs[job.externalId || String(i)] ? 'Sembunyikan' : 'Selengkapnya'}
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
                  <button
                    onClick={() => handleCoverLetter(job, i)}
                    disabled={generatingLetterFor === (job.externalId || String(i))}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#fef08a', color: '#000',
                      border: '2px solid #000', borderRadius: '6px',
                      fontWeight: 800, fontSize: '0.875rem',
                      cursor: 'pointer',
                      boxShadow: '3px 3px 0 0 #000',
                    }}
                  >
                    {generatingLetterFor === (job.externalId || String(i)) ? 'Membuat surat...' : 'Buat Surat Lamaran'}
                  </button>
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
                    disabled={savedIds.has(job.externalId || String(i))}
                    onClick={async (e) => {
                      const btn = e.currentTarget
                      const dedupKey = job.externalId || `${job.title}|${job.company}`
                      if (savedIds.has(job.externalId || String(i))) return
                      btn.disabled = true
                      btn.textContent = 'Menyimpan...'
                      try {
                        await fetchApi('/api/jobs', {
                          method: 'POST',
                          body: JSON.stringify({
                            ...(job.externalId ? { externalId: job.externalId } : {}),
                            title: job.title || 'Lowongan',
                            ...(job.company ? { company: job.company.substring(0, 200) } : {}),
                            ...(job.location ? { location: job.location.substring(0, 200) } : {}),
                            ...(job.jobType ? { jobType: job.jobType.substring(0, 50) } : {}),
                            ...(job.description ? { description: job.description.substring(0, 10000) } : {}),
                            ...(Array.isArray(job.requirements) && job.requirements.length ? { requirements: job.requirements.slice(0, 50).map((r: string) => String(r).substring(0, 500)) } : {}),
                            ...(job.salaryRange ? { salaryRange: job.salaryRange.substring(0, 100) } : {}),
                            ...(job.applyUrl && /^https?:\/\//.test(job.applyUrl) ? { applyUrl: job.applyUrl.substring(0, 500) } : {}),
                            ...(job.source ? { source: job.source.substring(0, 100) } : {}),
                            ...(typeof job.matchScore === 'number' && isFinite(job.matchScore) ? { matchScore: Math.min(Math.max(Math.round(job.matchScore), 0), 100) } : {}),
                            ...(job.matchBreakdown && typeof job.matchBreakdown === 'object' ? { matchBreakdown: job.matchBreakdown as Record<string, unknown> } : {}),
                          }),
                        })
                        setSavedIds(prev => new Set([...prev, dedupKey === job.externalId ? (job.externalId as string) : String(i)]))
                        btn.textContent = 'Tersimpan!'
                        btn.style.background = '#dcfce7'
                        btn.style.color = '#16a34a'
                        btn.style.borderColor = '#16a34a'
                      } catch (err) {
                        console.error('[Simpan] gagal:', err)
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

            {/* Load more */}
            {filteredResults.length > visibleCount && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.25rem' }}>
                <button
                  onClick={() => setVisibleCount(c => c + JOB_RESULTS_PER_PAGE)}
                  style={{
                    padding: '0.6rem 1.5rem',
                    background: '#fff', color: '#000',
                    border: '2px solid #000', borderRadius: '8px',
                    fontWeight: 800, fontSize: '0.9rem',
                    cursor: 'pointer',
                    boxShadow: '3px 3px 0 0 #000',
                  }}
                >
                  Muat {Math.min(JOB_RESULTS_PER_PAGE, filteredResults.length - visibleCount)} lagi ({visibleCount}/{filteredResults.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
