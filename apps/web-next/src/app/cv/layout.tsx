import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Analisis CV ATS dan CV Builder AI | GasKarir',
  description:
    'Upload CV untuk analisis ATS, cek keyword yang belum kuat, lalu buat CV rapi dan recruiter-friendly dengan bantuan AI.',
  path: '/cv',
  keywords: ['analisis CV ATS', 'buat CV online', 'CV AI Indonesia'],
})

export default function CVLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
