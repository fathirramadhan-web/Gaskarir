import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: 'Onboarding | GasKarir',
  description: 'Onboarding personal GasKarir untuk menyiapkan profil karir pengguna.',
  path: '/onboarding',
  noIndex: true,
})

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
