'use client'

import Image from 'next/image'
import Link from 'next/link'
import styles from './loading-result.module.css'

type LoadingResultProps = {
  title?: string
  subtitle?: string
  actionHref?: string
  actionLabel?: string
}

export function LoadingResult({
  title = 'Lagi nyiapin hasil...',
  subtitle = 'Bentar ya, hasilnya lagi dirapihin biar enak dibaca.',
  actionHref,
  actionLabel = 'Dashboard',
}: LoadingResultProps) {
  return (
    <div className={styles.page} aria-busy="true" aria-live="polite">
      <nav className={styles.topBar}>
        <div className={styles.brand}>
          <Image
            src="/gaskarir-logo.png"
            alt="GasKarir Logo"
            width={48}
            height={48}
            className={styles.logo}
            priority
          />
          GasKarir
        </div>
        {actionHref && (
          <Link href={actionHref} className={styles.action}>
            <span className="material-symbols-outlined" translate="no">arrow_back</span>
            {actionLabel}
          </Link>
        )}
      </nav>

      <main className={styles.stage}>
        <section className={styles.card}>
          <div className={styles.spinner} />
          <div className={styles.copy}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>
        </section>
      </main>
    </div>
  )
}
