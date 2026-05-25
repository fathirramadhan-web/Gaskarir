import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Profil Karir | GasKarir',
  description: 'Profil personal pengguna GasKarir untuk CV, interview, assessment, dan lamaran.',
  path: '/profile',
  noIndex: true,
})

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
