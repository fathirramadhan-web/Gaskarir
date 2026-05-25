import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Masuk atau Daftar | GasKarir',
  description:
    'Masuk ke GasKarir untuk mengelola CV, latihan interview, assessment, pencarian lowongan, dan tracking lamaran.',
  path: '/login',
  noIndex: true,
})

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
