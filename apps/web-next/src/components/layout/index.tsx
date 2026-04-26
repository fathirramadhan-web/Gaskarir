'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/auth-context'
import styles from './layout.module.css'

interface NavItem {
  href: string
  icon: string
  label: string
}

const navItems: NavItem[] = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { href: '/interview/history', icon: 'history', label: 'Riwayat' },
  { href: '/profile', icon: 'person', label: 'Profil' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <h1 className={styles.brandName} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Image src="/latview-logo.png" alt="Latview Logo" width={32} height={32} style={{ border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }} />
          LATVIEW
        </h1>
        <span className={styles.brandTag}>AI Interview — Semua Bidang</span>
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={
              (pathname?.startsWith(item.href) || (item.label === 'Riwayat' && pathname?.startsWith('/interview'))) && item.href !== '#'
                ? styles.navLinkActive
                : styles.navLink
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <Link href="/interview/setup" className={styles.newBtn}>
        New Interview
      </Link>
    </aside>
  )
}

export function TopBar() {
  return (
    <header className={styles.topBar}>
      <Link href="/dashboard" className={styles.topBarBrand} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Image src="/latview-logo.png" alt="Latview Logo" width={28} height={28} style={{ border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }} />
        LATVIEW
      </Link>
    </header>
  )
}

export function BottomNav() {
  const pathname = usePathname()
  const items = [
    { href: '/dashboard', icon: '🎙️', label: 'Beranda' },
    { href: '/interview/history', icon: '🕒', label: 'Riwayat' },
    { href: '/profile', icon: '👤', label: 'Profil' },
  ]

  return (
    <>
      <nav className={styles.bottomNav}>
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={
              (pathname?.startsWith(item.href) || (item.label === 'Riwayat' && pathname?.startsWith('/interview'))) && item.href !== '#'
                ? styles.bottomNavLinkActive
                : styles.bottomNavLink
            }
          >
            <span className={styles.navEmoji}>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className={styles.bottomNavSpacer} />
    </>
  )
}

export function Ticker() {
  return (
    <div className={styles.ticker}>
      <div className={styles.tickerContent}>
        💡 Tips: Gunakan metode STAR (Situation, Task, Action, Result) untuk semua jenis wawancara.
        &nbsp;&nbsp;&nbsp;&nbsp; 🏥 Kesehatan: Tunjukkan empati dan pengalaman klinis.
        &nbsp;&nbsp;&nbsp;&nbsp; 💼 Bisnis: Fokus pada dampak dan metrik yang terukur.
        &nbsp;&nbsp;&nbsp;&nbsp; 📚 Pendidikan: Ceritakan pendekatan mengajar yang inovatif.
        &nbsp;&nbsp;&nbsp;&nbsp; 🎨 Kreatif: Siapkan portofolio dan cerita di balik karyamu.
      </div>
    </div>
  )
}
