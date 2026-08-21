'use client'

import Link from 'next/link'
import styles from './error.module.css'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="id">
      <body>
        <div className={styles.container}>
          <div className={styles.content}>
            <h1 className={styles.title}>Oops!</h1>
            <h2 className={styles.subtitle}>Terjadi kesalahan sistem</h2>
            <p className={styles.description}>
              Maaf, ada masalah pada sistem. Tim kami sudah diberitahu. Silakan coba lagi.
            </p>
            <div className={styles.actions}>
              <button onClick={reset} className={styles.btnPrimary}>
                Coba Lagi
              </button>
              <Link href="/" className={styles.btnGhost}>
                Ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
