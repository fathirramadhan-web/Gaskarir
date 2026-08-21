'use client'

import { useEffect } from 'react'
import styles from './error.module.css'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[App Error]', error)
  }, [error])

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Oops!</h1>
        <h2 className={styles.subtitle}>Terjadi kesalahan</h2>
        <p className={styles.description}>
          Maaf, ada yang tidak beres. Silakan coba lagi atau kembali ke halaman utama.
        </p>
        <div className={styles.actions}>
          <button onClick={reset} className={styles.btnPrimary}>
            Coba Lagi
          </button>
          <a href="/dashboard" className={styles.btnGhost}>
            Ke Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
