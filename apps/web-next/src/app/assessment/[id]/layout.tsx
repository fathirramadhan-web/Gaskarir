import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Sesi Assessment | GasKarir',
  description:
    'Sesi dan hasil assessment personal di GasKarir untuk memetakan kesiapan seleksi kerja.',
  path: '/assessment',
  noIndex: true,
})

export default function AssessmentSessionLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
