'use client'

import Link from 'next/link'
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
  { href: '/interview', icon: 'video_chat', label: 'Interviews' },
  { href: '#', icon: 'groups', label: 'Candidates' },
  { href: '#', icon: 'leaderboard', label: 'Analytics' },
  { href: '#', icon: 'settings', label: 'Settings' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <h1 className={styles.brandName}>LATVIEW</h1>
        <span className={styles.brandTag}>AI Interview — Semua Bidang</span>
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={
              pathname?.startsWith(item.href) && item.href !== '#'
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
  const { profile, signOut } = useAuth()

  return (
    <header className={styles.topBar}>
      <div className={styles.topBarLeft}>
        <span className={`material-symbols-outlined ${styles.menuIcon}`}>menu</span>
        <span className={styles.topBarBrand}>LATVIEW</span>
      </div>
      <div className={styles.searchBox}>
        <span className="material-symbols-outlined" style={{ marginRight: 8 }}>search</span>
        <input className={styles.searchInput} placeholder="Search sessions..." type="text" />
      </div>
      <div className={styles.topBarRight}>
        <span className={`material-symbols-outlined ${styles.topBarIcon}`}>notifications</span>
        <span className={`material-symbols-outlined ${styles.topBarIcon}`}>help</span>
        <div className={styles.userChip} onClick={signOut} style={{ cursor: 'pointer' }} title="Klik untuk logout">
          {profile?.avatar_url ? (
            <img className={styles.avatar} src={profile.avatar_url} alt={profile.full_name || 'User'} />
          ) : (
            <div className={styles.avatar} style={{ background: 'var(--color-tertiary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>person</span>
            </div>
          )}
          <span className={styles.userName}>{profile?.full_name || profile?.email || 'User'}</span>
        </div>
      </div>
    </header>
  )
}

export function BottomNav() {
  const pathname = usePathname()
  const items = [
    { href: '/dashboard', icon: 'home', label: 'Home' },
    { href: '/interview', icon: 'chat_bubble', label: 'Interviews' },
    { href: '#', icon: 'bar_chart', label: 'Stats' },
    { href: '#', icon: 'account_circle', label: 'Profile' },
  ]

  return (
    <>
      <nav className={styles.bottomNav}>
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={
              pathname?.startsWith(item.href) && item.href !== '#'
                ? styles.bottomNavLinkActive
                : styles.bottomNavLink
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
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
