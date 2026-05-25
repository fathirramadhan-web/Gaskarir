'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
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
          <span className={styles.brandLogoFrame}>
            <Image src="/gaskarir-logo.png" alt="GasKarir Logo" width={56} height={56} className={styles.brandLogo} />
          </span>
          GasKarir
        </h1>
        <span className={styles.brandTag}>AI Career Prep Suite</span>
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
      <Link href="/dashboard" className={styles.topBarBrand} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span className={styles.topBarLogoFrame}>
          <Image src="/gaskarir-logo.png" alt="GasKarir Logo" width={48} height={48} className={styles.brandLogo} />
        </span>
        GasKarir
      </Link>
    </header>
  )
}

export function BottomNav() {
  const pathname = usePathname()
  const items = [
    { href: '/dashboard', icon: 'home', label: 'Beranda' },
    { href: '/interview/history', icon: 'history', label: 'Riwayat' },
    { href: '/profile', icon: 'person', label: 'Profil' },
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
        GAS KARIRMU! Rapikan CV, latihan interview, kerjakan assessment, cari job, dan track lamaranmu bareng GasKarir AI. &nbsp;&nbsp;&nbsp;&nbsp; Persiapan lebih rapi dari CV sampai offering. &nbsp;&nbsp;&nbsp;&nbsp; Berhenti overthinking, mulai susun langkah kariermu hari ini.
      </div>
    </div>
  )
}
