import Image from "next/image";
import Link from "next/link";
import { siteUrl } from "@/lib/seo";
import styles from "./landing.module.css";

const hypeLines = [
  "Anti nge-blank",
  "CV auto lebih niat",
  "Assessment ready",
  "Job hunting lebih kebaca",
  "Tracker biar gak lost",
  "Career glow-up",
];

const features = [
  {
    title: "AI Career Prep Suite",
    text: "Latihan interview live dengan AI yang nanya sesuai role dan CV kamu. Jawaban dibedah biar lebih terstruktur, percaya diri, dan gak kebanyakan muter.",
    icon: "graphic_eq",
    image: "/feature-1.png",
    href: "/interview/setup",
  },
  {
    title: "Analyze CV",
    text: "Upload CV, lalu dapet insight yang clear: bagian yang kurang kuat, keyword yang belum masuk, dan cara bikin recruiter lebih gampang notice kamu.",
    icon: "plagiarism",
    image: "/feature-2.png",
    href: "/cv",
  },
  {
    title: "CV Builder",
    text: "Bangun CV yang rapi tanpa drama formatting. Isi pengalamanmu, pilih struktur, generate konten dengan AI, lalu export buat apply.",
    icon: "description",
    image: "/feature-3.png",
    href: "/cv/builder",
  },
  {
    title: "Assessment Test",
    text: "Latihan tes seleksi biar gak kaget pas masuk tahap berikutnya. Cocok buat ngukur kesiapan, nemuin blind spot, dan sharpening sebelum submit.",
    icon: "quiz",
    image: "/feature-1.png",
    href: "/assessment/setup",
  },
  {
    title: "Job Finder",
    text: "Cari peluang yang lebih nyambung sama skill dan targetmu. Biar scrolling lowongan gak cuma vibes, tapi beneran punya arah.",
    icon: "work",
    image: "/feature-2.png",
    href: "/jobs",
  },
  {
    title: "Job Tracker",
    text: "Simpan status lamaran, deadline, notes interview, dan next step dalam satu dashboard. Bye spreadsheet chaos, hello career pipeline.",
    icon: "route",
    image: "/feature-3.png",
    href: "/jobs",
  },
];

const steps = [
  "Rapikan CV dan profil",
  "Latihan interview dan assessment",
  "Cari job yang match",
  "Track semua lamaran",
];

export default function LandingPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "GasKarir",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: siteUrl,
    image: `${siteUrl}/gaskarir-logo.png`,
    description:
      "Platform persiapan karir berbasis AI untuk analisis CV, CV builder, mock interview, assessment, pencarian lowongan, dan tracking lamaran.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IDR",
    },
    audience: {
      "@type": "Audience",
      audienceType: "Job seekers in Indonesia",
    },
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <nav className={styles.nav} aria-label="Main navigation">
        <Link href="/" className={styles.navBrand} aria-label="GasKarir home">
          <span className={styles.navLogoFrame}>
            <Image
              src="/gaskarir-logo.png"
              alt=""
              width={72}
              height={72}
              className={styles.navLogo}
              priority
            />
          </span>
          <span>GasKarir</span>
        </Link>
        <div className={styles.navLinks}>
          <a href="#fitur">Fitur</a>
          <a href="#cara-kerja">Cara kerja</a>
          <a href="#mulai">Mulai</a>
        </div>
        <Link href="/login" className={styles.loginBtn}>
          Masuk
        </Link>
      </nav>

      <main>
        <section className={styles.hero}>

          <div className={styles.heroWash} />
          <div className={styles.heroSparkOne} />
          <div className={styles.heroSparkTwo} />

          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>
              Career prep suite buat job hunter yang ogah winging it
            </p>
            <h1 className={styles.heroTitle}>
              Dari CV sampai offering, siapinnya di satu tempat.
            </h1>
            <p className={styles.heroDesc}>
              GasKarir bantu kamu analyze CV, build CV, latihan AI mock
              interview, ngerjain assessment test, cari job, dan track lamaran.
              Less panic, more progress.
            </p>
            <div
              className={styles.suitePills}
              aria-label="GasKarir feature suite"
            >
              <span>Mock Interview</span>
              <span>Analyze CV</span>
              <span>CV Builder</span>
              <span>Assessment</span>
              <span>Job Finder</span>
              <span>Job Tracker</span>
            </div>
            <div className={styles.heroActions}>
              <Link href="/login" className={styles.ctaPrimary}>
                Mulai upgrade karir
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <a href="#fitur" className={styles.ctaSecondary}>
                Lihat fiturnya
              </a>
            </div>
          </div>

          <div
            className={styles.heroPanel}
            aria-label="GasKarir feature preview"
          >
            <div className={styles.panelTop}>
              <span />
              <span />
              <span />
              <strong>GasKarir Career OS</strong>
            </div>
            <div className={styles.chatStack}>
              <p className={styles.aiBubble}>
                CV score naik, keyword makin match.
              </p>
              <p className={styles.userBubble}>
                Mock interview kelar, feedback aman.
              </p>
              <p className={styles.scoreBubble}>
                5 lamaran aktif lagi on track
              </p>
            </div>
          </div>
        </section>

        <section className={styles.marquee} aria-label="GasKarir highlights">
          <div className={styles.marqueeTrack}>
            {[...hypeLines, ...hypeLines].map((line, index) => (
              <span key={`${line}-${index}`}>{line}</span>
            ))}
          </div>
        </section>

        <section className={styles.problemSection}>
          <div className={styles.problemCopy}>
            <p className={styles.sectionKicker}>Real talk</p>
            <h2>
              Job hunting itu bukan cuma apply banyak. Ini soal siap, match, dan
              konsisten follow-up.
            </h2>
          </div>
          <div className={styles.problemCards}>
            <article>
              <span className="material-symbols-outlined" aria-hidden="true">
                rule_settings
              </span>
              <h3>Persiapan kepencar?</h3>
              <p>
                CV, interview, assessment, dan lamaran bisa kamu urus dalam flow
                yang sama.
              </p>
            </article>
            <article>
              <span className="material-symbols-outlined" aria-hidden="true">
                stacked_email
              </span>
              <h3>Apply banyak tapi lupa status?</h3>
              <p>
                Tracker bantu kamu tahu mana yang applied, interview, follow-up,
                atau offer.
              </p>
            </article>
            <article>
              <span className="material-symbols-outlined" aria-hidden="true">
                auto_fix_high
              </span>
              <h3>Butuh feedback yang gak random?</h3>
              <p>
                AI bantu kasih arahan yang actionable, dari CV sampai jawaban
                interview.
              </p>
            </article>
          </div>
        </section>

        <section className={styles.featuresSection} id="fitur">
          <div className={styles.sectionHeader}>
            <p className={styles.sectionKicker}>Built different</p>
            <h2>
              Semua fitur inti GasKarir, dibuat buat bikin journey apply kamu
              lebih niat.
            </h2>
          </div>
          <div className={styles.featureList}>
            {features.map((feature, index) => (
              <article className={styles.featureRow} key={feature.title}>
                <div className={styles.featureContent}>
                  <span className={styles.featureNumber}>0{index + 1}</span>
                  <span
                    className={`material-symbols-outlined ${styles.featureIcon}`}
                    aria-hidden="true"
                  >
                    {feature.icon}
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <Link href={feature.href} className={styles.featureLink}>
                    Coba fitur ini
                    <span
                      className="material-symbols-outlined"
                      aria-hidden="true"
                    >
                      north_east
                    </span>
                  </Link>
                </div>
                <div className={styles.featureMedia}>
                  <Image
                    src={feature.image}
                    alt=""
                    width={520}
                    height={390}
                    sizes="(max-width: 768px) 90vw, 42vw"
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.stepsSection} id="cara-kerja">
          <div className={styles.sectionHeader}>
            <p className={styles.sectionKicker}>No ribet-ribet club</p>
            <h2>
              Dari &quot;aku belum siap apply&quot; ke &quot;pipeline-ku
              rapi&quot; dalam satu flow.
            </h2>
          </div>
          <div className={styles.stepsGrid}>
            {steps.map((step, index) => (
              <div className={styles.stepItem} key={step}>
                <span>{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.finalCta} id="mulai">
          <div className={styles.finalCopy}>
            <p className={styles.sectionKicker}>
              Main character energy, but prepared
            </p>
            <h2>Mau lebih siap apply? Mulai dari CV, lanjut sampai tracker.</h2>
            <p>
              Satu platform buat bikin CV lebih solid, latihan seleksi, nemuin
              lowongan, dan jagain semua lamaran tetap kebaca.
            </p>
            <Link href="/login" className={styles.ctaPrimary}>
              Mulai sekarang
              <span className="material-symbols-outlined" aria-hidden="true">
                bolt
              </span>
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div>
          <strong>GasKarir</strong>
          <p>AI career prep suite for ambitious candidates in Indonesia.</p>
        </div>
        <p>(c) 2026 GasKarir. Built for the job-ready era.</p>
      </footer>
    </div>
  );
}
