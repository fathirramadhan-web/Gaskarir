import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Job Finder | GasKarir',
  description:
    'Cari lowongan kerja yang relevan dengan skill dan CV Anda, lengkap dengan match score.',
  path: '/jobs',
  keywords: ['cari lowongan kerja', 'job finder', 'match score lowongan'],
})

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
