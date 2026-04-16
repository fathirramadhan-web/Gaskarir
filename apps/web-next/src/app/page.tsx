import Link from 'next/link'
import styles from './landing.module.css'
import { AnalyticsService } from '@/services/analytics.service'

export default async function LandingPage() {
  const stats = await AnalyticsService.getGlobalStats()
  return (
    <div className={styles.page}>
      {/* Top Navigation */}
      <nav className={styles.nav}>
        <span className={styles.navBrand}>LATVIEW</span>
        <div className={styles.navLinks}>
          <a href="#features">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#company">Company</a>
        </div>
        <div className={styles.navRight}>
          <Link href="/login" className={styles.loginBtn}>Login</Link>
        </div>
      </nav>

      <main style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Decorative Stickers */}
        <div className={styles.stickers}>
          <div className={styles.sticker} style={{ top: 80, left: '10%', width: 64, height: 64, background: 'var(--color-secondary-container)', transform: 'rotate(12deg)', boxShadow: 'var(--neo-shadow-sm)' }} />
          <div className={styles.sticker} style={{ top: 160, right: '5%', width: 80, height: 80, background: 'var(--color-tertiary-container)', borderRadius: '50%', transform: 'rotate(-12deg)', boxShadow: 'var(--neo-shadow-sm)' }} />
          <div className={styles.sticker} style={{ bottom: 160, left: '5%', width: 96, height: 48, background: 'var(--color-primary-container)', transform: 'rotate(45deg)', boxShadow: 'var(--neo-shadow-sm)' }} />
        </div>

        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroBadge}>AI Career Co-Pilot</div>
          <h1 className={styles.heroTitle}>
            LATIHAN WAWANCARA DENGAN AI YANG{' '}
            <span className={styles.heroTitleAccent}>NGERTI</span> KAMU. 🎯
          </h1>
          <p className={styles.heroDesc}>
            Siapkan diri untuk karir impian di bidang apapun — teknologi, keuangan, kesehatan, pendidikan, kreatif, dan lainnya — dengan simulasi interview berbasis AI yang real-time dan mendalam.
          </p>
          <div className={styles.heroCta}>
            <Link href="/interview/setup" className={styles.ctaPrimary}>Mulai Latihan Sekarang</Link>
            <Link href="/dashboard" className={styles.ctaSecondary}>Lihat Demo</Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className={styles.stats}>
          <div className={styles.statsInner}>
            <div className={styles.statItem}>
              <span className={styles.statNumber} style={{ color: 'var(--color-secondary-container)' }}>{stats.activeUsers}+</span>
              <span className={styles.statLabel}>Active Users</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statNumber} style={{ color: 'var(--color-tertiary-container)' }}>{stats.averageScore}</span>
              <span className={styles.statLabel}>Rating Kepuasan</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statNumber} style={{ color: 'var(--color-primary-container)' }}>{stats.successRate}%</span>
              <span className={styles.statLabel}>Puas &amp; Diterima</span>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section id="features" className={styles.features}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Fitur Unggulan</h2>
            <div className={styles.sectionBar} />
          </div>
          <div className={styles.featureGrid}>
            <div className={styles.featureCardPink}>
              <div className={styles.featureIcon}>
                <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>video_chat</span>
              </div>
              <h3 className={styles.cardTitle}>AI Interviewer Real-time</h3>
              <p className={styles.cardDesc}>Interaksi suara langsung dengan AI pewawancara yang menyesuaikan pertanyaan dengan bidang dan posisi yang kamu lamar.</p>
            </div>
            <div className={styles.featureCardYellow}>
              <div className={styles.featureIcon}>
                <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>analytics</span>
              </div>
              <h3 className={styles.cardTitle}>STAR Method Analysis</h3>
              <p className={styles.cardDesc}>Feedback instan untuk memastikan jawaban kamu terstruktur menggunakan metode Situation, Task, Action, Result.</p>
            </div>
            <div className={styles.featureCardCyan}>
              <div className={styles.featureIcon}>
                <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>trending_up</span>
              </div>
              <h3 className={styles.cardTitle}>Progress Tracking</h3>
              <p className={styles.cardDesc}>Pantau peningkatan performa kamu dari setiap sesi latihan dengan dashboard statistik yang komprehensif.</p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className={styles.howItWorks}>
          <div className={styles.howItWorksInner}>
            <h2 className={styles.howTitle}>Cara Kerjanya</h2>
            <div className={styles.stepsGrid}>
              {[
                { num: '1', title: 'Pilih Bidang & Peran', desc: 'Unggah CV, pilih bidang industri, dan posisi pekerjaan yang ingin kamu lamar.' },
                { num: '2', title: 'Simulasi Live', desc: 'Lakukan interview suara langsung dengan AI yang paham konteks industri kamu selama 15-20 menit.' },
                { num: '3', title: 'Analisa & Skor', desc: 'Dapatkan raport detail mengenai kelebihan dan area yang perlu ditingkatkan.' },
              ].map((step) => (
                <div key={step.num} className={styles.stepItem}>
                  <div className={styles.stepBox}>{step.num}</div>
                  <h4 className={styles.stepTitle}>{step.title}</h4>
                  <p className={styles.stepDesc}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bento Grid */}
        <section className={styles.bento}>
          <div className={styles.bentoGrid}>
            <div className={styles.bentoMain}>
              <h3 className={styles.bentoMainTitle}>AI Insight Engine</h3>
              <p className={styles.bentoMainDesc}>AI kami menganalisa nada bicara, kecepatan, dan substansi jawaban kamu untuk memberikan skor akurasi yang objektif.</p>
            </div>
            <div className={styles.bentoWide}>
              <div style={{ flex: 1 }}>
                <h4 className={styles.cardTitle}>10,000+ Pertanyaan</h4>
                <p style={{ fontWeight: 700 }}>Database pertanyaan dari berbagai industri — teknologi, keuangan, kesehatan, pendidikan, hukum, kreatif, dan banyak lagi.</p>
              </div>
              <div style={{ width: 96, height: 96, background: '#fff', border: '4px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: '3rem' }}>database</span>
              </div>
            </div>
            <div className={styles.bentoSmallWhite}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>verified</span>
              <p style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, textTransform: 'uppercase', fontSize: '1.125rem', lineHeight: 1.2 }}>Multi-Industri &amp; Multi-Peran</p>
            </div>
            <div className={styles.bentoSmallBlack}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-tertiary-container)' }}>history_edu</span>
              <p style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, textTransform: 'uppercase', fontSize: '1.125rem', lineHeight: 1.2 }}>Laporan PDF Lengkap</p>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className={styles.footerCta}>
          <div className={styles.footerCtaInner}>
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h2 className={styles.footerCtaTitle}>Siap Diterima?</h2>
              <p className={styles.footerCtaDesc}>Gabung dengan ribuan kandidat sukses lainnya.</p>
            </div>
            <Link href="/login" className={styles.footerCtaBtn}>Coba Sekarang</Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div>
            <h3 className={styles.footerBrand}>LATVIEW</h3>
            <p className={styles.footerDesc}>Membantu kandidat di seluruh Indonesia dari berbagai bidang untuk menaklukkan wawancara kerja dengan AI.</p>
            <div className={styles.footerSocials}>
              <div className={styles.footerSocialIcon}><span className="material-symbols-outlined" style={{ color: '#000', fontSize: '1.25rem' }}>share</span></div>
              <div className={styles.footerSocialIcon}><span className="material-symbols-outlined" style={{ color: '#000', fontSize: '1.25rem' }}>alternate_email</span></div>
            </div>
          </div>
          <div>
            <h4 className={styles.footerColTitle} style={{ color: 'var(--color-secondary-container)' }}>Platform</h4>
            <ul className={styles.footerLinks}>
              <li><a href="#">Simulasi Interview</a></li>
              <li><a href="#">Bank Pertanyaan</a></li>
              <li><a href="#">Analisa CV</a></li>
              <li><a href="#">Pricing</a></li>
            </ul>
          </div>
          <div>
            <h4 className={styles.footerColTitle} style={{ color: 'var(--color-tertiary-container)' }}>Resources</h4>
            <ul className={styles.footerLinks}>
              <li><a href="#">Blog Karir</a></li>
              <li><a href="#">Panduan STAR</a></li>
              <li><a href="#">Community</a></li>
              <li><a href="#">Affiliate</a></li>
            </ul>
          </div>
          <div>
            <h4 className={styles.footerColTitle} style={{ color: 'var(--color-primary-container)' }}>Company</h4>
            <ul className={styles.footerLinks}>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p className={styles.footerCopy}>© 2024 LATVIEW AI INTERVIEWING. ALL RIGHTS RESERVED.</p>
          <p className={styles.footerCopy}>BUILT FOR THE FUTURE OF HIRING.</p>
        </div>
      </footer>
    </div>
  )
}
