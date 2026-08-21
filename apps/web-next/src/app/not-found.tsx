import Link from 'next/link'
import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>404</h1>
        <h2 className={styles.subtitle}>Halaman tidak ditemukan</h2>
        <p className={styles.description}>
          Sepertinya halaman yang kamu cari sudah dipindahkan atau tidak tersedia.
        </p>
        <div className={styles.actions}>
          <Link href="/dashboard" className={styles.btnPrimary}>
            Kembali ke Dashboard
          </Link>
          <Link href="/" className={styles.btnGhost}>
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  )
}
