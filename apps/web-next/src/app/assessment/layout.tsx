import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Latihan Assessment Test Kerja | GasKarir',
  description:
    'Latihan assessment test untuk memetakan kesiapan, menemukan blind spot, dan mempersiapkan diri sebelum proses seleksi kerja.',
  path: '/assessment/setup',
  keywords: ['assessment test kerja', 'latihan tes kerja', 'tes seleksi kerja'],
})

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
