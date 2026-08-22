import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Save original env
const originalEnv = { ...process.env }

describe('SEO utilities', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  describe('siteUrl', () => {
    it('should use NEXT_PUBLIC_SITE_URL when set', async () => {
      process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com'
      const { siteUrl } = await import('@/lib/seo')
      expect(siteUrl).toBe('https://example.com')
    })

    it('should strip trailing slash from siteUrl', async () => {
      process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com/'
      const { siteUrl } = await import('@/lib/seo')
      expect(siteUrl).toBe('https://example.com')
    })

    it('should use VERCEL_URL as fallback', async () => {
      delete process.env.NEXT_PUBLIC_SITE_URL
      process.env.VERCEL_URL = 'my-app.vercel.app'
      const { siteUrl } = await import('@/lib/seo')
      expect(siteUrl).toBe('https://my-app.vercel.app')
    })
  })

  describe('siteConfig', () => {
    it('should have required fields', async () => {
      const { siteConfig } = await import('@/lib/seo')
      expect(siteConfig.name).toBe('GasKarir')
      expect(siteConfig.title).toBeTruthy()
      expect(siteConfig.description).toBeTruthy()
      expect(siteConfig.locale).toBe('id_ID')
      expect(siteConfig.image).toBeTruthy()
      expect(Array.isArray(siteConfig.keywords)).toBe(true)
      expect(siteConfig.keywords.length).toBeGreaterThan(0)
    })
  })

  describe('createMetadata', () => {
    it('should create metadata with required fields', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'Test Page',
        description: 'Test description',
      })

      expect(meta.title).toBe('Test Page')
      expect(meta.description).toBe('Test description')
    })

    it('should include Open Graph metadata', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'OG Test',
        description: 'OG description',
      })

      expect(meta.openGraph).toBeDefined()
      expect(meta.openGraph?.title).toBe('OG Test')
      expect(meta.openGraph?.description).toBe('OG description')
      expect(meta.openGraph?.locale).toBe('id_ID')
      expect((meta.openGraph as Record<string, unknown> | undefined)?.type).toBe('website')
    })

    it('should include Twitter card metadata', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'Twitter Test',
        description: 'Twitter description',
      })

      expect(meta.twitter).toBeDefined()
      expect((meta.twitter as Record<string, unknown> | undefined)?.card).toBe('summary_large_image')
      expect(meta.twitter?.title).toBe('Twitter Test')
    })

    it('should set canonical URL from path', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'Canonical Test',
        description: 'Test',
        path: '/interview/setup',
      })

      expect(meta.alternates?.canonical).toBe('/interview/setup')
    })

    it('should handle noIndex option', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'No Index',
        description: 'Should not be indexed',
        noIndex: true,
      })

      expect(meta.robots).toEqual({
        index: false,
        follow: false,
        nocache: true,
      })
    })

    it('should allow indexing by default', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'Index Me',
        description: 'Should be indexed',
      })

      expect(meta.robots).toEqual({
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      })
    })

    it('should merge custom keywords with defaults', async () => {
      const { createMetadata } = await import('@/lib/seo')
      const meta = createMetadata({
        title: 'Keywords Test',
        description: 'Test',
        keywords: ['custom-keyword'],
      })

      expect(meta.keywords).toContain('custom-keyword')
      expect(meta.keywords).toContain('GasKarir')
    })
  })
})
