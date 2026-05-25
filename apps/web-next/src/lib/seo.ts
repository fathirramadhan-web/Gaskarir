import type { Metadata } from 'next'

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://gaskarir.com')
).replace(/\/$/, '')

export const siteConfig = {
  name: 'GasKarir',
  title: 'GasKarir - AI Career Prep Suite',
  description:
    'GasKarir bantu job hunter Indonesia menyiapkan CV ATS-friendly, latihan interview AI, assessment, pencarian lowongan, dan tracking lamaran dalam satu platform.',
  locale: 'id_ID',
  image: '/gaskarir-logo.png',
  keywords: [
    'GasKarir',
    'persiapan karir',
    'AI career prep',
    'CV ATS friendly',
    'analisis CV',
    'CV builder',
    'latihan interview AI',
    'mock interview',
    'assessment test',
    'job finder',
    'job tracker',
    'lowongan kerja Indonesia',
  ],
}

type SeoOptions = {
  title: string
  description: string
  path?: string
  keywords?: string[]
  noIndex?: boolean
}

export function createMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  noIndex = false,
}: SeoOptions): Metadata {
  const canonicalPath = path.startsWith('/') ? path : `/${path}`
  const canonicalUrl = `${siteUrl}${canonicalPath}`
  const imageUrl = `${siteUrl}${siteConfig.image}`

  return {
    title,
    description,
    keywords: [...siteConfig.keywords, ...keywords],
    alternates: {
      canonical: canonicalPath,
      languages: {
        id: canonicalPath,
      },
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 1024,
          height: 1024,
          alt: 'GasKarir AI Career Prep Suite',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  }
}
