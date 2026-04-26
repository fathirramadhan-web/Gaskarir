'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useInterviews, deleteInterview } from '@/hooks/use-api'
import styles from './page.module.css'

type Tab = 'selesai' | 'tidak-selesai' | 'setup'

export default function InterviewHistoryPage() {
  const [activeTab, setActiveTab] = useState<Tab>('selesai')

  const tabs: { id: Tab; label: string }[] = [
    { id: 'selesai', label: 'Selesai' },
    { id: 'tidak-selesai', label: 'Tidak Selesai' },
    { id: 'setup', label: 'Setup' },
  ]

  const { data: apiInterviews, loading, refetch } = useInterviews()
  const interviews = apiInterviews || []
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)

  const handleDeleteClick = (interviewId: string, e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation from parent Link
    e.stopPropagation()
    setShowDeleteModal(interviewId)
  }

  const confirmDelete = async () => {
    if (!showDeleteModal) return
    setDeletingId(showDeleteModal)
    try {
      await deleteInterview(showDeleteModal)
      await refetch()
    } catch (err) {
      console.error('Failed to delete interview:', err)
      alert('Gagal menghapus wawancara')
    } finally {
      setDeletingId(null)
      setShowDeleteModal(null)
    }
  }

  const colors = ['cardPink', 'cardBlue', 'cardYellow', 'cardGreen', 'cardOrange']

  // Map API data to UI structure
  const mappedInterviews = interviews.map((inv, index) => ({
    id: inv.id,
    name: inv.job_title,
    status: inv.status === 'completed' ? 'Selesai' : inv.status === 'in_progress' ? 'Tidak Selesai' : 'Setup',
    rawStatus: inv.status,
    description: `Wawancara dengan ${inv.company_name || 'Perusahaan Opsional'} - ${inv.industry}`,
    date: new Date(inv.created_at).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }),
    color: colors[index % colors.length],
  }))

  const completedInterviews = mappedInterviews.filter(i => i.rawStatus === 'completed')
  const uncompletedInterviews = mappedInterviews.filter(i => i.rawStatus === 'in_progress')
  const setupInterviews = mappedInterviews.filter(i => i.rawStatus === 'setup')

  const renderEmptyState = () => (
    <div className={styles.emptyState}>
      <span className={`material-symbols-outlined ${styles.emptyIcon}`}>chat_bubble</span>
      <h3 className={styles.emptyTitle}>Belum Ada Riwayat</h3>
      <p className={styles.emptyDesc}>
        Anda belum melakukan wawancara. Mulai sesi pertama untuk melihat riwayat di sini
      </p>
      <Link href="/interview/setup" className={styles.startBtn}>
        Mulai Wawancara Pertama
      </Link>
    </div>
  )

  const renderList = (items: any[]) => {
    if (items.length === 0) return renderEmptyState()

    return (
      <div className={styles.list}>
        {items.map((item) => (
          <Link key={item.id} href={`/interview/${item.id}/result`} className={`${styles.card} ${styles[item.color]}`} style={{ textDecoration: 'none' }}>
            <div className={styles.cardContent}>
              <div className={styles.cardHeader}>
                <span className={styles.cardName}>{item.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`${styles.cardTag} ${item.status === 'Setup' ? styles.tagWhite : styles.tagYellow}`}>
                    {item.status}
                  </span>
                  <button
                    onClick={(e) => handleDeleteClick(item.id, e)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', display: 'flex', opacity: deletingId === item.id ? 0.5 : 1 }}
                    disabled={deletingId === item.id}
                    title="Hapus wawancara"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '1.25rem', color: 'var(--color-error)' }}>delete</span>
                  </button>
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
      return (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>
          Memuat riwayat...
        </div>
      )
    }

    switch (activeTab) {
      case 'selesai':
        return renderList(completedInterviews)
      case 'tidak-selesai':
        return renderList(uncompletedInterviews)
      case 'setup':
        return renderList(setupInterviews)
      default:
        return null
    }
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Mobile Top Bar matching image */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #E1DCCD', background: 'var(--bg-surface)' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', marginRight: '1rem', color: 'var(--color-on-background)' }}>arrow_back</span>
        </Link>
        <span style={{ color: 'var(--color-on-surface-variant)', fontSize: '1.125rem' }}>Riwayat</span>
      </div>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Riwayat Wawancara</h1>
          <p className={styles.subtitle}>
            Lihat progres dan perkembangan latihan wawancara Anda
          </p>
        </div>

        <div className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {renderContent()}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className={styles.modalOverlay} onClick={() => !deletingId && setShowDeleteModal(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Hapus Riwayat?</h3>
            <p className={styles.modalDesc}>
              Apakah Anda yakin ingin menghapus riwayat wawancara ini? Tindakan ini tidak dapat dibatalkan.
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
