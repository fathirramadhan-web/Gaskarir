import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Hasil Analisis CV | GasKarir',
  description:
    'Hasil analisis CV personal di GasKarir berisi insight ATS, keyword, dan rekomendasi perbaikan.',
  path: '/cv/analyze',
  noIndex: true,
})

export default function CVAnalyzeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
