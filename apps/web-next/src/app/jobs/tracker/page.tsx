'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import styles from './tracker.module.css'
import { fetchApi } from '@/lib/fetch-api'

const STATUS_LIST = [
  { key: 'all', label: 'Semua', icon: 'list' },
  { key: 'saved', label: 'Disimpan', icon: 'bookmark' },
  { key: 'applied', label: 'Dilamar', icon: 'send' },
  { key: 'interview', label: 'Interview', icon: 'mic' },
  { key: 'offer', label: 'Offering', icon: 'workspace_premium' },
  { key: 'accepted', label: 'Diterima', icon: 'check_circle' },
  { key: 'rejected', label: 'Ditolak', icon: 'cancel' },
] as const

const STATUS_STYLE: Record<string, string> = {
  saved: styles.statusSaved,
  applied: styles.statusApplied,
  interview: styles.statusInterview,
  offer: styles.statusOffer,
  accepted: styles.statusAccepted,
  rejected: styles.statusRejected,
}

const STATUS_LABELS: Record<string, string> = {
  saved: 'Disimpan',
  applied: 'Dilamar',
  interview: 'Interview',
  offer: 'Offering',
  accepted: 'Diterima',
  rejected: 'Ditolak',
}

interface Application {
  id: string
  title: string
  company: string | null
  status: string
  notes: string | null
  applied_at: string | null
  next_action: string | null
  deadline: string | null
  created_at: string
  updated_at: string
}

interface Stats {
  total: number
  saved: number
  applied: number
  interview: number
  offer: number
  accepted: number
  rejected: number
}

export default function JobTrackerPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, saved: 0, applied: 0, interview: 0, offer: 0, accepted: 0, rejected: 0 })
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [editApp, setEditApp] = useState<Application | null>(null)

  // Form fields
  const [formTitle, setFormTitle] = useState('')
  const [formCompany, setFormCompany] = useState('')
  const [formStatus, setFormStatus] = useState('saved')
  const [formNotes, setFormNotes] = useState('')
  const [formNextAction, setFormNextAction] = useState('')
  const [formDeadline, setFormDeadline] = useState('')
  const [sortBy, setSortBy] = useState<'updated' | 'deadline' | 'title'>('updated')
  const [practiceInterviews, setPracticeInterviews] = useState<{ id: string; job_title: string; company_name: string | null; completed_at: string | null }[]>([])

  // Sort apps: updated desc (default), deadline asc, title A-Z
  const sortedApps = [...apps].sort((a, b) => {
    if (sortBy === 'deadline') {
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return a.deadline.localeCompare(b.deadline)
    }
    if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '')
    return (b.updated_at || '').localeCompare(a.updated_at || '')
  })

  function exportCsv() {
    const rows = [
      ['Posisi', 'Perusahaan', 'Status', 'Dilamar', 'Next Action', 'Deadline', 'Catatan'],
      ...apps.map(a => [
        a.title || '', a.company || '', STATUS_LABELS[a.status] || a.status,
        a.applied_at ? a.applied_at.split('T')[0] : '',
        a.next_action || '', a.deadline || '', (a.notes || '').replace(/\n/g, ' '),
      ]),
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `job-tracker-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const fetchData = useCallback(async () => {
    try {
      const [appsData, statsData] = await Promise.all([
        fetchApi<Application[]>('/api/jobs/applications'),
        fetchApi<Stats>('/api/jobs/stats'),
      ])
      setApps(Array.isArray(appsData) ? appsData : [])
      setStats(statsData || { total: 0, saved: 0, applied: 0, interview: 0, offer: 0, accepted: 0, rejected: 0 })
    } catch (err) {
      console.error('Failed to fetch tracker data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  function resetForm() {
    setFormTitle('')
    setFormCompany('')
    setFormStatus('saved')
    setFormNotes('')
    setFormNextAction('')
    setFormDeadline('')
    setShowForm(false)
    setEditApp(null)
  }

  async function handleAddApplication(e: React.FormEvent) {
    e.preventDefault()
    if (!formTitle.trim()) return
    setFormLoading(true)

    try {
      await fetchApi('/api/jobs/applications', {
        method: 'POST',
        body: JSON.stringify({
          title: formTitle.trim(),
          company: formCompany.trim() || undefined,
          status: formStatus,
          notes: formNotes.trim() || undefined,
          nextAction: formNextAction.trim() || undefined,
          deadline: formDeadline || undefined,
        }),
      })
      resetForm()
      fetchData()
    } catch (err) {
      console.error('Failed to add application:', err)
    } finally {
      setFormLoading(false)
    }
  }

  async function handleUpdateStatus(appId: string, newStatus: string) {
    try {
      await fetchApi(`/api/jobs/applications/${appId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      })
      fetchData()
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }

  async function handleSaveEdit() {
    if (!editApp) return
    setFormLoading(true)
    try {
      await fetchApi(`/api/jobs/applications/${editApp.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: formStatus,
          notes: formNotes.trim() || undefined,
          nextAction: formNextAction.trim() || undefined,
          deadline: formDeadline || undefined,
        }),
      })
      resetForm()
      fetchData()
    } catch (err) {
      console.error('Failed to update application:', err)
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDeleteApp(appId: string) {
    if (!confirm('Hapus lamaran ini?')) return
    try {
      await fetchApi(`/api/jobs/applications/${appId}`, { method: 'DELETE' })
      fetchData()
    } catch (err) {
      console.error('Failed to delete application:', err)
    }
  }

  function openEditModal(app: Application) {
    setEditApp(app)
    setFormStatus(app.status)
    setFormNotes(app.notes || '')
    setFormNextAction(app.next_action || '')
    setFormDeadline(app.deadline || '')
    // Load completed practice interviews once for linking
    if (practiceInterviews.length === 0) {
      fetchApi<{ id: string; job_title: string; company_name: string | null; completed_at: string | null }[]>('/api/interviews?limit=50')
        .then(data => setPracticeInterviews(Array.isArray(data) ? data.filter(i => i.completed_at) : []))
        .catch(() => {})
    }
  }

  const filtered = (filter === 'all' ? sortedApps : sortedApps.filter(a => a.status === filter))

  function formatDate(dateStr: string | null) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function isDeadlineClose(deadline: string | null) {
    if (!deadline) return false
    const diff = new Date(deadline).getTime() - Date.now()
    return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000 // within 3 days
  }

  return (
    <div className={styles.page}>
      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.navLinks}>
          <Link href="/jobs" className={styles.navLink}>Job Finder</Link>
        </div>
        <div className={styles.title}>Job Tracker</div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Pipeline funnel */}
        {stats.total > 0 && (
          <div style={{ background: '#fff', border: '3px solid #000', borderRadius: '10px', padding: '1rem 1.25rem', marginBottom: '1.5rem', boxShadow: '4px 4px 0 0 #000' }}>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#000', marginBottom: '0.6rem' }}>Pipeline</div>
            {(() => {
              const stages = [
                { key: 'saved', label: 'Disimpan', n: stats.saved, color: '#6b7280' },
                { key: 'applied', label: 'Dilamar', n: stats.applied, color: '#1d4ed8' },
                { key: 'interview', label: 'Interview', n: stats.interview, color: '#eab308' },
                { key: 'offer', label: 'Offering', n: stats.offer, color: '#16a34a' },
                { key: 'accepted', label: 'Diterima', n: stats.accepted, color: '#15803d' },
              ]
              return stages.map(s => (
                <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <div style={{ width: '80px', fontWeight: 800, fontSize: '0.75rem', color: '#374151' }}>{s.label}</div>
                  <div style={{ flex: 1, height: '14px', background: '#f3f4f6', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.max((s.n / stats.total) * 100, s.n > 0 ? 6 : 0)}%`,
                      height: '100%', background: s.color,
                      transition: 'width 0.3s',
                    }} />
                  </div>
                  <div style={{ width: '28px', fontWeight: 800, fontSize: '0.8rem', color: '#000', textAlign: 'right' }}>{s.n}</div>
                </div>
              ))
            })()}
          </div>
        )}

        {/* Stats Overview */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Lamaran</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#1d4ed8' }}>
            <div className={styles.statValue} style={{ color: '#1d4ed8' }}>{stats.applied}</div>
            <div className={styles.statLabel}>Dilamar</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#eab308' }}>
            <div className={styles.statValue} style={{ color: '#92400e' }}>{stats.interview}</div>
            <div className={styles.statLabel}>Interview</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#16a34a' }}>
            <div className={styles.statValue} style={{ color: '#16a34a' }}>{stats.offer}</div>
            <div className={styles.statLabel}>Offering</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#15803d' }}>
            <div className={styles.statValue} style={{ color: '#15803d' }}>{stats.accepted}</div>
            <div className={styles.statLabel}>Diterima</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#dc2626' }}>
            <div className={styles.statValue} style={{ color: '#dc2626' }}>{stats.rejected}</div>
            <div className={styles.statLabel}>Ditolak</div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className={styles.tabs}>
          {STATUS_LIST.map(s => (
            <button
              key={s.key}
              className={`${styles.tab} ${filter === s.key ? styles.tabActive : ''}`}
              onClick={() => setFilter(s.key)}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* Add Application */}
        {!showForm ? (
          <button className={styles.btnToggleForm} onClick={() => setShowForm(true)}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>add_circle</span>
            Tambah Lamaran Manual
          </button>
        ) : (
          <form className={styles.addForm} onSubmit={handleAddApplication}>
            <div className={styles.addFormTitle}>
              <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>edit_note</span>
              Tambah Lamaran Baru
            </div>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.formLabel}>Posisi *</label>
                <input
                  className={styles.formInput}
                  placeholder="contoh: Frontend Developer"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={styles.formLabel}>Perusahaan</label>
                <input
                  className={styles.formInput}
                  placeholder="contoh: PT Teknologi Indonesia"
                  value={formCompany}
                  onChange={e => setFormCompany(e.target.value)}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Status</label>
                <select
                  className={styles.formSelect}
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value)}
                >
                  <option value="saved">Disimpan</option>
                  <option value="applied">Dilamar</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offering</option>
                  <option value="accepted">Diterima</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </div>
              <div>
                <label className={styles.formLabel}>Deadline</label>
                <input
                  type="date"
                  className={styles.formInput}
                  value={formDeadline}
                  onChange={e => setFormDeadline(e.target.value)}
                />
              </div>
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label className={styles.formLabel}>Next Action</label>
              <input
                className={styles.formInput}
                placeholder="contoh: Follow-up email HR, Siapkan portfolio..."
                value={formNextAction}
                onChange={e => setFormNextAction(e.target.value)}
              />
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label className={styles.formLabel}>Catatan</label>
              <textarea
                className={styles.formTextarea}
                placeholder="Catatan tambahan..."
                value={formNotes}
                onChange={e => setFormNotes(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button type="button" className={styles.btnToggleForm} style={{ flex: 1 }} onClick={resetForm}>
                Batal
              </button>
              <button
                type="submit"
                className={styles.btnAdd}
                style={{ flex: 2 }}
                disabled={!formTitle.trim() || formLoading}
              >
                {formLoading ? 'Menyimpan...' : 'Tambah Lamaran'}
              </button>
            </div>
          </form>
        )}

        {/* Applications List */}
        <div>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              {filter === 'all' ? 'Semua Lamaran' : STATUS_LABELS[filter] || filter}
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                ({filtered.length})
              </span>
            </div>
            {apps.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Urutkan"
                  style={{
                    padding: '0.35rem 0.6rem', border: '2px solid #000', borderRadius: '8px',
                    fontWeight: 700, fontSize: '0.8rem', background: '#fff', cursor: 'pointer',
                  }}
                >
                  <option value="updated">Terbaru diupdate</option>
                  <option value="deadline">Deadline terdekat</option>
                  <option value="title">Nama A-Z</option>
                </select>
                <button
                  onClick={exportCsv}
                  title="Export CSV"
                  style={{
                    width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#fff', border: '2px solid #000', borderRadius: '8px', cursor: 'pointer',
                    boxShadow: '2px 2px 0 0 #000',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>download</span>
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className={styles.emptyState}>
              <span className="material-symbols-outlined" style={{ fontSize: '3rem', display: 'block', marginBottom: '0.5rem' }}>hourglass_empty</span>
              <div className={styles.emptyTitle}>Memuat data...</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <span className="material-symbols-outlined" style={{ fontSize: '3rem', display: 'block', marginBottom: '0.5rem' }}>inbox</span>
              <div className={styles.emptyTitle}>
                {filter === 'all' ? 'Belum ada lamaran' : `Tidak ada lamaran berstatus "${STATUS_LABELS[filter]}"`}
              </div>
              <div className={styles.emptyDesc}>
                {filter === 'all'
                  ? 'Tambah lamaran manual atau simpan dari Job Finder.'
                  : 'Coba filter status lainnya.'}
              </div>
            </div>
          ) : (
            <div className={styles.appList}>
              {filtered.map(app => (
                <div key={app.id} className={styles.appCard}>
                  <div className={styles.appHeader}>
                    <div>
                      <div className={styles.appTitle}>{app.title}</div>
                      <div className={styles.appCompany}>{app.company || 'Perusahaan tidak diketahui'}</div>
                    </div>
                    <span className={`${styles.statusBadge} ${STATUS_STYLE[app.status] || styles.statusSaved}`}>
                      {STATUS_LABELS[app.status] || app.status}
                    </span>
                  </div>

                  <div className={styles.appMeta}>
                    {app.applied_at && (
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280' }}>
                        Apply: {formatDate(app.applied_at)}
                      </span>
                    )}
                    {app.status === 'applied' && app.updated_at && Date.now() - new Date(app.updated_at).getTime() > 7 * 24 * 60 * 60 * 1000 && (
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 800,
                        padding: '0.2rem 0.6rem', borderRadius: '999px',
                        background: '#ffedd5', color: '#c2410c', border: '2px solid #ea580c',
                      }}>
                        Follow up ({Math.floor((Date.now() - new Date(app.updated_at).getTime()) / (7 * 24 * 60 * 60 * 1000))} minggu)
                      </span>
                    )}
                    {app.deadline && (
                      <span className={styles.deadlineBadge} style={isDeadlineClose(app.deadline) ? { background: '#fecaca', color: '#dc2626', borderColor: '#dc2626' } : {}}>
                        Deadline: {formatDate(app.deadline)}
                        {isDeadlineClose(app.deadline) && ' (Mendekati)'}
                      </span>
                    )}
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#9ca3af' }}>
                      Updated: {formatDate(app.updated_at)}
                    </span>
                  </div>

                  {app.next_action && (
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1d4ed8', marginBottom: '0.5rem' }}>
                      Next: {app.next_action}
                    </div>
                  )}

                  {app.notes && (
                    <div className={styles.appNotes}>Catatan: {app.notes}</div>
                  )}

                  <div className={styles.appActions}>
                    {/* Quick status change */}
                    <select
                      className={styles.editSelect}
                      value={app.status}
                      onChange={e => handleUpdateStatus(app.id, e.target.value)}
                    >
                      <option value="saved">Disimpan</option>
                      <option value="applied">Dilamar</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offering</option>
                      <option value="accepted">Diterima</option>
                      <option value="rejected">Ditolak</option>
                    </select>
                    <button className={styles.btnSmall} onClick={() => openEditModal(app)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>edit</span>
                      Edit
                    </button>
                    <button className={`${styles.btnSmall} ${styles.btnDanger}`} onClick={() => handleDeleteApp(app.id)} style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editApp && (
        <div className={styles.modalOverlay} onClick={() => resetForm()}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>Edit: {editApp.title}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label className={styles.formLabel}>Status</label>
                <select
                  className={styles.formSelect}
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value)}
                >
                  <option value="saved">Disimpan</option>
                  <option value="applied">Dilamar</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offering</option>
                  <option value="accepted">Diterima</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </div>
              <div>
                <label className={styles.formLabel}>Deadline</label>
                <input
                  type="date"
                  className={styles.formInput}
                  value={formDeadline}
                  onChange={e => setFormDeadline(e.target.value)}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Next Action</label>
                <input
                  className={styles.formInput}
                  placeholder="contoh: Follow-up email HR..."
                  value={formNextAction}
                  onChange={e => setFormNextAction(e.target.value)}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Catatan</label>
                <textarea
                  className={styles.formTextarea}
                  placeholder="Catatan tambahan..."
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                />
              </div>
              {practiceInterviews.length > 0 && (
                <div>
                  <label className={styles.formLabel}>Sesi Latihan Interview AI</label>
                  <select
                    className={styles.formSelect}
                    value={(editApp as Application & { interview_session_id?: string | null }).interview_session_id || ''}
                    onChange={async e => {
                      const sessionId = e.target.value || null
                      try {
                        await fetchApi(`/api/jobs/applications/${editApp.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ interviewSessionId: sessionId }),
                        })
                        setEditApp({ ...editApp, interview_session_id: sessionId } as Application & { interview_session_id?: string | null })
                      } catch (err) {
                        console.error('Failed to link interview:', err)
                      }
                    }}
                  >
                    <option value="">— Belum ditautkan —</option>
                    {practiceInterviews.map(iv => (
                      <option key={iv.id} value={iv.id}>
                        {iv.job_title}{iv.company_name ? ` — ${iv.company_name}` : ''} ({new Date(iv.completed_at!).toLocaleDateString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className={styles.modalActions}>
              <button className={styles.btnModalCancel} onClick={resetForm}>Batal</button>
              <button className={styles.btnModalSave} onClick={handleSaveEdit} disabled={formLoading}>
                {formLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
