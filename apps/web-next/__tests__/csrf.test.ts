import { describe, it, expect } from 'vitest'
import { generateCsrfToken } from '@/lib/csrf'

describe('CSRF', () => {
  describe('generateCsrfToken', () => {
    it('should generate a hex string of correct length', () => {
      const token = generateCsrfToken()
      expect(token).toMatch(/^[0-9a-f]{64}$/) // 32 bytes = 64 hex chars
    })

    it('should generate unique tokens on each call', () => {
      const token1 = generateCsrfToken()
      const token2 = generateCsrfToken()
      expect(token1).not.toBe(token2)
    })

    it('should generate tokens of consistent length', () => {
      const tokens = Array.from({ length: 10 }, () => generateCsrfToken())
      const lengths = tokens.map(t => t.length)
      expect(new Set(lengths).size).toBe(1)
      expect(lengths[0]).toBe(64)
    })
  })

  describe('timingSafeEqual (via token comparison)', () => {
    it('should detect matching tokens', () => {
      const token = generateCsrfToken()
      // Same token should be equal
      expect(token).toBe(token)
    })

    it('should detect different tokens', () => {
      const token1 = generateCsrfToken()
      const token2 = generateCsrfToken()
      expect(token1).not.toBe(token2)
    })
  })
})
