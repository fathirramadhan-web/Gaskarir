import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'CV Builder AI ATS-Friendly | GasKarir',
  description:
    'Buat CV yang rapi, ATS-friendly, dan siap apply dengan template terstruktur serta bantuan konten dari AI.',
  path: '/cv/builder',
  keywords: ['CV builder AI', 'template CV ATS', 'buat CV ATS-friendly'],
})

export default function CVBuilderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
