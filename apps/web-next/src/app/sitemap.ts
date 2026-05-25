import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

const routes = [
  { path: '/', priority: 1 },
  { path: '/cv', priority: 0.8 },
  { path: '/cv/builder', priority: 0.7 },
  { path: '/assessment/setup', priority: 0.7 },
  { path: '/jobs', priority: 0.7 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: route.priority,
  }))
}
