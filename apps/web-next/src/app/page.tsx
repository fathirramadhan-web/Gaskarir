import Image from "next/image";
import Link from "next/link";
import { siteUrl } from "@/lib/seo";
import styles from "./landing.module.css";

const problems = [
  {
    num: "01",
    title: "CV belum menjual",
    text: "Recruiter hanya butuh 6 detik untuk memutuskan. CV kamu harus langsung bicara — bukan sekadar daftar pengalaman.",
  },
  {
    num: "02",
    title: "Lamar banyak, panggilan nol",
    text: "Bukan berarti kamu tidak capable. Mungkin CV-mu yang belum optimal. Perbaiki dulu, hasilnya akan berbicara sendiri.",
  },
  {
    num: "03",
    title: "Blank saat interview kritis",
    text: "Setiap orang punya cerita menarik. Tapi tidak semua bisa menyusunnya jadi jawaban yang compelling. Latihan bikin kamu lebih terstruktur dan percaya diri.",
  },
  {
    num: "04",
    title: "Status lamaran tidak jelas",
    text: "Sudah apply, interview, follow-up — tapi semuanya tersebar. Semua harus tercatat di satu tempat agar tidak ada yang terlewat.",
  },
];

const features = [
  {
    idx: "01",
    title: "AI Mock Interview",
    subtitle: "Latihan interview yang efektif",
    text: "AI bertanya sesuai posisi dan CV-mu. Jawaban dianalisis — mana yang sudah kuat, mana yang perlu diperbaiki. Kamu jadi lebih terstruktur tanpa menghafal.",
    image: "/interview-carousel.png",
    href: "/interview/setup",
  },
  {
    idx: "02",
    title: "CV Analyzer",
    subtitle: "Diagnosis sebelum recruiter menilai",
    text: "Upload CV, dapat insight: keyword yang kurang, format yang belum ATS-friendly, dan section yang perlu diperkuat. Feedback jujur, bukan sekadar pujian.",
    image: "/cvanalyze-carousel.png",
    href: "/cv",
  },
  {
    idx: "03",
    title: "CV Builder",
    subtitle: "Dari kosong ke PDF siap kirim",
    text: "Isi pengalamanmu, AI bantu susun kontennya, pilih template yang rapi, lalu langsung export. Tidak perlu ahli design, tidak perlu bingung formatting.",
    image: "/cvbuilder-carousel.png",
    href: "/cv/builder",
  },
  {
    idx: "04",
    title: "Assessment Prep",
    subtitle: "Tes seleksi bukan lagi misteri",
    text: "Latihan soal yang mirip assessment sungguhan. Ukur kesiapanmu, temukan blind spot. Saat masuk tahap seleksi, kamu sudah tahu polanya.",
    image: "/assessment-carousel.png",
    href: "/assessment/setup",
  },
  {
    idx: "05",
    title: "Job Finder",
    subtitle: "Cari lowongan yang tepat sasaran",
    text: "Bukan cari kerja asal-asalan. AI mencocokkan lowongan dengan skill, pengalaman, dan target karirmu. Setiap rekomendasi punya alasan.",
    image: "/jobfinder-carousel.png",
    href: "/jobs",
  },
  {
    idx: "06",
    title: "Job Tracker",
    subtitle: "Kelola semua lamaran di satu tempat",
    text: "Semua lamaran tercatat dalam satu dashboard. Status, deadline, catatan interview, follow-up — semuanya terlihat jelas. Tidak ada yang terlewat.",
    image: "/jobtracker-carousel.png",
    href: "/jobs",
  },
];

const steps = [
  {
    num: "01",
    title: "Perbaiki CV-mu",
    desc: "Upload CV, AI analisis dan beri tahu apa yang perlu diperbaiki. Lalu rebuild dengan CV Builder agar hasilnya siap untuk recruiter.",
  },
  {
    num: "02",
    title: "Latihan interview dan assessment",
    desc: "Mock interview dengan AI yang memahami konteks posisimu. Assessment prep untuk mengukur seberapa siap kamu sebenarnya.",
  },
  {
    num: "03",
    title: "Temukan lowongan yang cocok",
    desc: "Job Finder mencarikan lowongan yang sesuai dengan profilmu. Tidak perlu buang waktu melamar ke posisi yang tidak relevan.",
  },
  {
    num: "04",
    title: "Pantau semua lamaran",
    desc: "Semua lamaran masuk ke Job Tracker. Update status, pengingat deadline, catatan — pipeline-mu jadi rapi dan terbaca.",
  },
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
      "Platform persiapan karir berbasis AI — analisis CV, CV builder, mock interview, assessment, pencarian lowongan, dan tracking lamaran.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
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

      {/* NAV */}
      <nav className={styles.nav} aria-label="Navigasi utama">
        <Link href="/" className={styles.navBrand} aria-label="GasKarir beranda">
          <span className={styles.navLogoFrame}>
            <Image
              src="/gaskarir-logo.png"
              alt=""
              width={64}
              height={64}
              className={styles.navLogo}
              priority
            />
          </span>
          <span className={styles.navWordmark}>GasKarir</span>
        </Link>
        <div className={styles.navCenter}>
          <a href="#fitur">Fitur</a>
          <a href="#cara-kerja">Cara Kerja</a>
        </div>
        <div className={styles.navActions}>
          <Link href="/login" className={styles.navLogin}>
            Masuk
          </Link>
          <Link href="/login" className={styles.navRegister}>
            Daftar
          </Link>
        </div>
      </nav>

      <main>
        {/* HERO — Centered Layout */}
        <section className={styles.hero}>
          <div className={styles.heroLeft}>
            <h1 className={styles.heroTitle}>
              Siap kerja, bukan sekadar <span>semangat.</span>
            </h1>
            <p className={styles.heroDesc}>
              Analisis CV, bangun CV baru, latihan interview terarah, persiapan
              assessment, cari lowongan, dan pantau lamaran — semua dalam satu
              platform. Gratis, tanpa syarat.
            </p>
            <div className={styles.heroActions}>
              <Link href="/login" className={styles.btnPrimary}>
                Mulai sekarang
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <a href="#fitur" className={styles.btnGhost}>
                Lihat fiturnya
              </a>
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <section className={styles.marquee} aria-label="Sorotan GasKarir">
          <div className={styles.marqueeTrack}>
            {[
              "Anti blank saat interview",
              "CV otomatis lebih kuat",
              "Assessment siap",
              "Lamaran lebih terarah",
              "Tracker agar tidak terlewat",
              "Karir lebih terencana",
              "Persiapan tanpa ribet",
              "Interview lebih percaya diri",
              "Siap untuk recruiter",
              "Pipeline rapi dan terbaca",
            ]
              .flatMap((line) => [line, line])
              .map((line, i) => (
                <span className={styles.marqueeItem} key={`${line}-${i}`}>
                  {line}
                  <span className={styles.marqueeSep}>&mdash;</span>
                </span>
              ))}
          </div>
        </section>

        {/* BEFORE & AFTER COMPARISON */}
        <section className={styles.comparisonSection}>
          <div className={styles.comparisonHeader}>
            <span className={styles.sectionTag}>
              <span className={styles.sectionTagLine} />
              Bandingkan Prosesnya
            </span>
            <h2 className={styles.sectionTitle}>
              Tinggalkan cara lama. Mulai pakai <em>sistem.</em>
            </h2>
            <p className={styles.sectionSub}>
              Kebanyakan orang gagal bukan karena tidak mampu, tapi karena tidak punya pipeline yang terstruktur dan alat persiapan yang tepat.
            </p>
          </div>
          <div className={styles.comparisonGrid}>
            <article className={styles.beforeCard}>
              <h3>Sebelum GasKarir</h3>
              <ul>
                <li>
                  <span className={`material-symbols-outlined ${styles.beforeIcon}`}>cancel</span>
                  <span>CV dibuat manual, sering berantakan dan tidak lolos filter ATS recruiter.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.beforeIcon}`}>cancel</span>
                  <span>Lamar puluhan kerja asal-asalan tanpa tahu seberapa cocok skill Anda.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.beforeIcon}`}>cancel</span>
                  <span>Blank saat ditanya interview kritis karena kurang latihan terarah.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.beforeIcon}`}>cancel</span>
                  <span>Status lamaran tersebar berantakan dan lupa follow-up statusnya.</span>
                </li>
              </ul>
            </article>
            <article className={styles.afterCard}>
              <h3>Sesudah GasKarir</h3>
              <ul>
                <li>
                  <span className={`material-symbols-outlined ${styles.afterIcon}`}>check_circle</span>
                  <span>CV rapi instan, dianalisis AI agar sesuai kriteria kelayakan recruiter.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.afterIcon}`}>check_circle</span>
                  <span>Mencocokkan kecocokan posisi lowongan secara otomatis sebelum melamar.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.afterIcon}`}>check_circle</span>
                  <span>Latihan mock interview dengan asisten interaktif beserta feedback detail instan.</span>
                </li>
                <li>
                  <span className={`material-symbols-outlined ${styles.afterIcon}`}>check_circle</span>
                  <span>Semua status lamaran terpantau rapi dalam satu Kanban Job Tracker otomatis.</span>
                </li>
              </ul>
            </article>
          </div>
        </section>

        {/* FEATURES — Bento grid with custom mini simulators */}
        <section className={styles.featuresSection} id="fitur">
          <div className={styles.featuresHeader}>
            <span className={styles.sectionTag}>
              <span className={styles.sectionTagLine} />
              Enam Fitur Utama
            </span>
            <h2 className={styles.sectionTitle}>
              Alat lengkap untuk <em>kesiapan karirmu.</em>
            </h2>
          </div>
          <div className={styles.bentoGrid}>
            {features.map((f) => {
              // Custom visual components for each bento card instead of static images
              let visualSim = null;
              if (f.idx === "01") {
                visualSim = (
                  <div className={styles.bentoChatSim}>
                    <div className={styles.bentoChatSimBubble}>
                      <span className={`material-symbols-outlined ${styles.bentoChatIcon}`}>support_agent</span>
                      <span>Asisten AI: Ceritakan pengalaman Anda menangani konflik.</span>
                    </div>
                    <div className={`${styles.bentoChatSimBubble} ${styles.bentoChatSimBubbleUser}`}>
                      <span className={`material-symbols-outlined ${styles.bentoChatIcon}`}>person</span>
                      <span>Anda: Saya menggunakan metode STAR...</span>
                    </div>
                  </div>
                );
              } else if (f.idx === "02") {
                visualSim = (
                  <div className={styles.bentoAtsWidget}>
                    <div className={styles.bentoAtsScoreCircle}>88%</div>
                    <div className={styles.bentoAtsInfo}>
                      <span className={styles.bentoAtsTitle}>CV ATS Score</span>
                      <span className={styles.bentoAtsTip}>3 saran perbaikan</span>
                    </div>
                  </div>
                );
              } else if (f.idx === "03") {
                visualSim = (
                  <div className={styles.bentoDocWidget}>
                    <div className={styles.bentoDocCorner} />
                    <div className={styles.bentoDocTitle} />
                    <div className={styles.bentoDocLine} />
                    <div className={styles.bentoDocLine} />
                    <div className={`${styles.bentoDocLine} ${styles.bentoDocLineShort}`} />
                  </div>
                );
              } else if (f.idx === "04") {
                visualSim = (
                  <div className={styles.bentoQuizSim}>
                    <div className={styles.bentoQuizQuestion}>Selesaikan pola: 3, 6, 12, 24, ...</div>
                    <div className={styles.bentoQuizOption}>A. 36</div>
                    <div className={`${styles.bentoQuizOption} ${styles.bentoQuizOptionActive}`}>
                      <span className={`material-symbols-outlined ${styles.bentoQuizCheck}`}>check</span>
                      <span>B. 48</span>
                    </div>
                  </div>
                );
              } else if (f.idx === "05") {
                visualSim = (
                  <div className={styles.bentoJobWidget}>
                    <div className={styles.bentoJobHeader}>
                      <span className={styles.bentoJobRole}>Frontend Developer</span>
                      <span className={styles.bentoJobMatch}>94% Cocok</span>
                    </div>
                    <div className={styles.bentoJobTags}>
                      <span className={styles.bentoJobTag}>React</span>
                      <span className={styles.bentoJobTag}>Next.js</span>
                      <span className={styles.bentoJobTag}>TypeScript</span>
                    </div>
                  </div>
                );
              } else if (f.idx === "06") {
                visualSim = (
                  <div className={styles.bentoKanbanWidget}>
                    <div className={styles.bentoKanbanCol}>
                      <span className={styles.bentoKanbanColTitle}>Lamar</span>
                      <div className={styles.bentoKanbanCard}>Tokopedia</div>
                    </div>
                    <div className={styles.bentoKanbanCol}>
                      <span className={styles.bentoKanbanColTitle}>Interview</span>
                      <div className={`${styles.bentoKanbanCard} ${styles.bentoKanbanCardActive}`}>Shopee</div>
                    </div>
                    <div className={styles.bentoKanbanCol}>
                      <span className={styles.bentoKanbanColTitle}>Tawaran</span>
                      <div className={styles.bentoKanbanCard}>Gojek</div>
                    </div>
                  </div>
                );
              }

              // Alternating card backgrounds according to DESIGN.md tokens
              let cardClass = styles.bentoCard;
              if (f.idx === "02" || f.idx === "05") {
                cardClass = `${styles.bentoCard} ${styles.bentoCardInfo}`;
              } else if (f.idx === "03" || f.idx === "06") {
                cardClass = `${styles.bentoCard} ${styles.bentoCardLight}`;
              }

              return (
                <Link href={f.href} className={cardClass} key={f.idx}>
                  <div className={styles.bentoVisualArea}>
                    {visualSim}
                  </div>
                  <div className={styles.bentoContent}>
                    <span className={styles.bentoIdx}>Alat {f.idx}</span>
                    <h3>{f.title}</h3>
                    <p className={styles.bentoSubtitle}>{f.subtitle}</p>
                    <p className={styles.bentoDesc}>{f.text}</p>
                    <span className={styles.bentoCta}>
                      Coba sekarang &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* STEPS — Visual workflow */}
        <section className={styles.stepsSection} id="cara-kerja">
          <div className={styles.stepsHeader}>
            <span className={styles.sectionTag}>
              <span className={styles.sectionTagLine} />
              Alur Kerja
            </span>
            <h2 className={styles.sectionTitle}>
              Langkah demi langkah menuju <em>tawaran kerja.</em>
            </h2>
          </div>
          <div className={styles.stepsGrid}>
            {steps.map((step, i) => (
              <div className={styles.stepCard} key={step.num}>
                <div className={styles.stepNumWrap}>
                  <span className={styles.stepNum}>{step.num}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
                {i < steps.length - 1 && (
                  <div className={styles.stepArrow} aria-hidden="true">
                    <span>&mdash;&rarr;</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA — Light Pink Box as per DESIGN.md */}
        <section className={styles.finalCta} id="mulai">
          <div className={styles.finalInner}>
            <span className={styles.sectionTagLight}>
              <span className={styles.sectionTagLineLight} />
              Mulai Langkah Pertama
            </span>
            <h2>
              Berhenti scroll. Mulai <em>bangun karirmu.</em>
            </h2>
            <p>
              Gratis selamanya, tanpa masa percobaan tersembunyi. Alat bantu persiapan karir lengkap yang siap mendampingi perjalanan kerja Anda.
            </p>
            <Link href="/login" className={styles.btnWhite}>
              Mulai sekarang gratis
              <span className="material-symbols-outlined" aria-hidden="true">
                bolt
              </span>
            </Link>
            <span className={styles.finalNote}>
              Hanya butuh 2 menit untuk mendaftar dan mencoba semua fitur.
            </span>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerLeft}>
          <strong>GasKarir</strong>
          <span className={styles.footerSep} />
          <p>Platform persiapan karir berbasis AI untuk pencari kerja di Indonesia.</p>
        </div>
        <p className={styles.footerCopy}>&copy; 2026 GasKarir</p>
      </footer>
    </div>
  );
}
