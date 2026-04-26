import Link from 'next/link'
import Image from 'next/image'
import styles from './landing.module.css'

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Top Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navBrand}>
          <Image src="/latview-logo.png" alt="Latview Logo" width={48} height={48} className={styles.navLogo} />
          LATVIEW
        </div>
        <div className={styles.navRight}>
          <Link href="/login" className={styles.loginBtn}>Mulai Aja Dulu</Link>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              Sering <span className={styles.heroTitleAccent}>Grogi & Nge-blank</span> <br />
              Pas Interview?
            </h1>
            <p className={styles.heroDesc}>
              Jangan biarkan rasa panik ngerusak peluangmu! <br />
              Waktunya simulasi dan siapin jawaban mautmu dari sekarang.
            </p>
            <Link href="/login" className={styles.ctaPrimary}>
              Gas Cobain <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </section>

        {/* About Section */}
        <section className={styles.about}>
          <div className={styles.aboutInner}>
            <h2 className={styles.aboutTitle}>APA ITU <span className={styles.aboutTitleAccent}>LATVIEW?</span></h2>
            <p className={styles.aboutDesc}>
              Bingung mau latihan interview? Sini ke Latview! Simulasi santai bareng AI biar kamu auto-pede dan anti nge-blank pas hari-H.
            </p>
          </div>
        </section>

        {/* Features Section (Zig Zag) */}
        <section className={styles.featuresWrapper}>
          {/* Feature 1 */}
          <div className={`${styles.featureSection} ${styles.featureSectionWhite}`}>
            <div className={styles.featuresHeader}>
              <h2 className={styles.featuresTitle}>Kenapa harus <span className={styles.featuresTitleAccent}>LATVIEW?</span></h2>
            </div>
            <div className={styles.featureRow}>
              <div className={styles.featureContent}>
                <h3 className={styles.featureSubtitle}>Personalized</h3>
                <p className={styles.featureDesc}>
                  Latihan interview yang bener-bener ngerti kamu. Latview nyesuain tiap pertanyaan sama profil dan tujuan karirmu, bikin persiapanmu jadi jauh lebih efektif dan personal.
                </p>
              </div>
              <div className={styles.featureGraphic}>
                {/* Gantilah src di bawah ini dengan path image kamu */}
                <img src="/feature-1.png" alt="AI Interview" className={styles.featureImage} />
              </div>
            </div>
          </div>

          {/* Feature 2 (Reversed) */}
          <div className={`${styles.featureSection} ${styles.featureSectionGray}`}>
            <div className={`${styles.featureRow} ${styles.reverse}`}>
              <div className={styles.featureContent}>
                <h3 className={styles.featureSubtitle}>AI Mock Up Interview</h3>
                <p className={styles.featureDesc}>
                  Simulasi yang berasa nyata banget! Cara paling ampuh buat ngilangin rasa grogi dan cegah nge-blank pas ditanya HRD beneran nanti.
                </p>
              </div>
              <div className={styles.featureGraphic}>
                {/* Gantilah src di bawah ini dengan path image kamu */}
                <img src="/feature-2.png" alt="STAR Analysis" className={styles.featureImage} />
              </div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className={`${styles.featureSection} ${styles.featureSectionWhite}`}>
            <div className={styles.featureRow}>
              <div className={styles.featureContent}>
                <h3 className={styles.featureSubtitle}>Result</h3>
                <p className={styles.featureDesc}>
                  Liat hasil latihanmu lewat skor dan feedback objektif. Gak perlu nebak-nebak lagi, sekarang kamu tahu apa yang harus diperbaiki biar langsung keterima kerja.
                </p>
              </div>
              <div className={styles.featureGraphic}>
                {/* Gantilah src di bawah ini dengan path image kamu */}
                <img src="/feature-3.png" alt="Progress Tracking" className={styles.featureImage} />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className={styles.bottomCta}>
          <h2 className={styles.bottomCtaTitle}>Ubah Dari 'Nanti Dikabari' Jadi <span className={styles.bottomCtaTitleAccent}>'Selamat Bergabung'</span></h2>
          <p className={styles.bottomCtaDesc}>
            Jangan biarkan persiapan yang kurang merusak masa depanmu. Latihan bareng Latview dan amankan tawaran kerjamu hari ini juga.
          </p>
          <Link href="/login" className={styles.ctaPrimary}>
            Mulai Latihan
          </Link>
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
