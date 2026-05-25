import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Job Tracker | GasKarir',
  description:
    'Pantau status lamaran kerja, deadline, catatan interview, dan follow-up dalam satu dashboard karir.',
  path: '/jobs/tracker',
  keywords: ['job tracker', 'pantau lamaran', 'status lamaran kerja'],
})

export default function TrackerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
