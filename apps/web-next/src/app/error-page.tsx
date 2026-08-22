import Link from 'next/link'
import Image from 'next/image'
import styles from './error-page.module.css'

interface ErrorPageProps {
  code: string
  title: string
  description: string
  image: string
  imageAlt: string
}

export default function ErrorPage({ code, title, description, image, imageAlt }: ErrorPageProps) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.imageWrap}>
          <Image
            src={image}
            alt={imageAlt}
            width={280}
            height={280}
            className={styles.image}
            priority
          />
        </div>
        <h1 className={styles.title}>{code}</h1>
        <h2 className={styles.subtitle}>{title}</h2>
        <p className={styles.description}>{description}</p>
        <div className={styles.actions}>
          <Link href="/dashboard" className={styles.btnPrimary}>
            Balik ke Dashboard
          </Link>
          <Link href="/" className={styles.btnGhost}>
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  )
}
