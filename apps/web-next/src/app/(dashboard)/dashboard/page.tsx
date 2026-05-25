import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardCarousel } from './dashboard-carousel'
import styles from './dashboard.module.css'


const services = [
  {
    title: 'Latihan Interview',
    desc: 'Latih kemampuan wawancara kamu lewat simulasi interview dengan AI.',
    href: '/interview/setup',
    image: '/interviews.png',
  },
  {
    title: 'Cek Skor CV',
    desc: 'Unggah CV kamu dan dapatkan skor kelolosan ATS lengkap dengan analisisnya.',
    href: '/cv',
    image: '/cvanalyze.png',
  },
  {
    title: 'CV Builder',
    desc: 'Buat CV yang terstruktur, profesional, dan siap digunakan untuk apply.',
    href: '/cv/builder',
    image: '/cvbuilder.png',
  },
  {
    title: 'Assessment Test',
    desc: 'Ikuti latihan tes seleksi untuk mengukur kesiapan dan menemukan blind spot.',
    href: '/assessment/setup',
    image: '/assessment.png',
  },
  {
    title: 'Job Finder',
    desc: 'Cari lowongan kerja yang relevan dan lihat kecocokan dengan profilmu.',
    href: '/jobs',
    image: '/jobfinder.png',
  },
  {
    title: 'Job Tracker',
    desc: 'Pantau status lamaran, deadline, catatan interview, dan follow-up.',
    href: '/jobs/tracker',
    image: '/jobtracker.png',
  },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single() as { data: { full_name: string | null; email: string | null } | null }

  const email = profile?.email || user.email || ''
  const userName = profile?.full_name || email.split('@')[0] || 'User'

  return (
    <div className={styles.container}>
      <DashboardCarousel />

      <header className={styles.pageHeader}>
        <h2>Selamat Datang, {userName}!</h2>
        <p>Layanan Kami</p>
      </header>

      <section className={styles.servicesGrid} aria-label="Layanan Kami">
        {services.map((service) => (
          <article className={styles.serviceCard} key={service.title}>
            <div className={styles.cardVisual} aria-hidden="true">
              <Image
                src={service.image}
                alt=""
                fill
                sizes="120px"
                className={styles.cardImage}
              />
            </div>
            <h3>{service.title}</h3>
            <p>{service.desc}</p>
            <Link href={service.href} className={styles.cardButton}>
              Mulai Sekarang
            </Link>
          </article>
        ))}
      </section>
    </div>
  )
}
