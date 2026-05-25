import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Latihan Interview AI | GasKarir',
  description:
    'Latihan mock interview dengan AI berdasarkan role dan CV, lengkap dengan feedback untuk membuat jawaban lebih terstruktur.',
  path: '/interview/setup',
  keywords: ['latihan interview AI', 'mock interview Indonesia', 'persiapan wawancara kerja'],
  noIndex: true,
})

export default function InterviewLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
