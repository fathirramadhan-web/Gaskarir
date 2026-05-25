'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './cv-setup.module.css'

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
]

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const DEFAULT_ANALYZE_ERROR = 'Terjadi kesalahan saat menganalisis CV Anda.'

async function getAnalyzeResponseMessage(res: Response) {
  try {
    const json = await res.json()
    return {
      message: json.error || DEFAULT_ANALYZE_ERROR,
      data: json.data,
    }
  } catch {
    return {
      message: DEFAULT_ANALYZE_ERROR,
      data: null,
    }
  }
}

export default function CVSetupPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [cvFile, setCvFile] = useState<File | null>(null)
  const [cvPreview, setCvPreview] = useState<string | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)

  function validateFile(file: File): string | null {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Format file tidak didukung. Gunakan: ${ALLOWED_EXTENSIONS.join(', ')}`
    }
    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(ext)) {
      return `Tipe file tidak valid. Gunakan: PDF, DOCX, DOC, PNG, JPG`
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

    // Generate preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (ev) => setCvPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      setCvPreview(null)
    }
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
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (ev) => setCvPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      setCvPreview(null)
    }
  }

  function removeFile() {
    setCvFile(null)
    setCvPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleAnalyze() {
    if (!cvFile) return
    setAnalyzing(true)

    try {
      const formData = new FormData()
      formData.append('file', cvFile)
      if (jobDescription.trim()) {
        formData.append('jobDescription', jobDescription.trim())
      }

      const res = await fetch('/api/cv/analyze', {
        method: 'POST',
        body: formData,
      })

      const json = await getAnalyzeResponseMessage(res)
      if (!res.ok) {
        setErrorModal({
          title: 'Belum Bisa Dianalisis',
          message: json.message || 'Gagal menganalisis CV',
        })
        setAnalyzing(false)
        return
      }

      if (json.data?.id) {
        router.push(`/cv/analyze/${json.data.id}`)
      } else {
        setErrorModal({
          title: 'Belum Bisa Dianalisis',
          message: 'Analisisnya sudah jalan, tapi hasilnya belum kebawa balik. Coba ulang sekali lagi ya.',
        })
        setAnalyzing(false)
      }
    } catch (err: unknown) {
      setErrorModal({
        title: 'Belum Bisa Dianalisis',
        message: err instanceof Error ? err.message : DEFAULT_ANALYZE_ERROR,
      })
      setAnalyzing(false)
    }
  }

  const fileIcon = cvFile?.type === 'application/pdf' ? '📄'
    : cvFile?.type?.startsWith('image/') ? '🖼️'
    : cvFile?.name?.endsWith('.docx') || cvFile?.name?.endsWith('.doc') ? '📝'
    : '📎'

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
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.title}>CV Analysis — ATS Check</div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Header */}
        <div className={styles.stepHeader}>
          <h2 className={styles.stepHeaderTitle}>Upload CV Anda</h2>
          <p className={styles.stepHeaderDesc}>
            Upload file CV (PDF, DOCX, atau Foto) untuk dianalisis ATS compatibility-nya oleh AI.
          </p>
        </div>

        {/* Builder Link */}
        <div 
          className={styles.neoCardOutline} 
          style={{ cursor: 'pointer', marginBottom: '1.5rem', borderColor: '#3b82f6', background: '#eff6ff' }} 
          onClick={() => router.push('/cv/builder')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-symbols-outlined">edit_document</span>
                Belum punya CV? Buat dengan AI
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e40af', marginTop: '0.25rem' }}>
                Gunakan template terstruktur dan biarkan AI membantu Anda merancang CV yang ATS-friendly.
              </div>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: '#1d4ed8' }}>arrow_forward</span>
          </div>
        </div>

        {/* File Upload Area */}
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
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: '#6b7280' }}>
                cloud_upload
              </span>
              <div style={{ fontWeight: 800, fontSize: '1.125rem', marginTop: '0.75rem', color: '#000' }}>
                Klik atau Drag & Drop file CV
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                Format: PDF, DOCX, DOC, PNG, JPG — Maks 5MB
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2.5rem' }}>{fileIcon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#000' }}>{cvFile.name}</div>
                <div style={{ display: 'none' }}>
                  {(cvFile.size / 1024 / 1024).toFixed(2)} MB • {cvFile.type || 'unknown'}
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile() }}
                style={{
                  background: '#ef4444', color: '#fff', border: '2px solid #000',
                  borderRadius: '8px', padding: '0.5rem 1rem', fontWeight: 800,
                  cursor: 'pointer', boxShadow: '2px 2px 0 0 #000',
                }}
              >
                ✕ Hapus
              </button>
            </div>
          )}

          {cvPreview && (
            <div style={{ marginTop: '1rem', borderTop: '2px dashed #e5e7eb', paddingTop: '1rem' }}>
              <img src={cvPreview} alt="Preview CV" style={{ maxWidth: '100%', maxHeight: '200px', border: '2px solid #000', borderRadius: '4px' }} />
            </div>
          )}
        </div>

        {/* Optional Job Description */}
        <div className={styles.neoCardOutline} style={{ cursor: 'default' }}>
          <div className={styles.neoCardHeader}>
            <div>
              <div className={styles.neoCardTitle}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', verticalAlign: 'middle', marginRight: '0.5rem' }}>work</span>
                Job Description (Opsional)
              </div>
              <div className={styles.neoCardDesc}>
                Tambahkan deskripsi pekerjaan untuk analisis keyword matching yang lebih akurat.
              </div>
            </div>
          </div>
          <textarea
            className={styles.neoTextarea}
            placeholder="Paste job description disini untuk keyword matching..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={4}
          />
        </div>

        {/* Submit */}
        <div className={styles.bottomNav}>
          <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
            <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>
              Kembali
            </button>
            <button
              className={`${styles.btnNext} ${cvFile ? styles.btnNextActive : ''}`}
              disabled={!cvFile || analyzing}
              onClick={handleAnalyze}
            >
              {analyzing ? '⏳ Menganalisis...' : '🔍 Analisis CV'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
