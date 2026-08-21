import { describe, it, expect } from 'vitest'
import { generateCsrfToken } from '../csrf'

describe('CSRF', () => {
  describe('generateCsrfToken', () => {
    it('returns a hex string of correct length', () => {
      const token = generateCsrfToken()
      expect(token).toMatch(/^[0-9a-f]{64}$/) // 32 bytes = 64 hex chars
    })

    it('returns unique tokens on each call', () => {
      const token1 = generateCsrfToken()
      const token2 = generateCsrfToken()
      expect(token1).not.toBe(token2)
    })
  })
})
