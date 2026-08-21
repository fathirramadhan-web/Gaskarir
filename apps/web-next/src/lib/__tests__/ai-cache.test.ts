import { describe, it, expect, beforeEach } from 'vitest'
import { getCached, setCache, buildCacheKey, clearCache, TTL } from '../ai-cache'

describe('AI Cache', () => {
  beforeEach(() => {
    clearCache()
  })

  describe('getCached / setCache', () => {
    it('returns undefined for missing key', () => {
      expect(getCached('nonexistent')).toBeUndefined()
    })

    it('returns cached value', () => {
      setCache('key1', { data: 'test' }, 60000)
      expect(getCached('key1')).toEqual({ data: 'test' })
    })

    it('returns undefined for expired entry', async () => {
      setCache('key2', 'value', 1) // 1ms TTL
      await new Promise(r => setTimeout(r, 10)) // wait for expiry
      expect(getCached('key2')).toBeUndefined()
    })

    it('overwrites existing key', () => {
      setCache('key3', 'old', 60000)
      setCache('key3', 'new', 60000)
      expect(getCached('key3')).toBe('new')
    })
  })

  describe('buildCacheKey', () => {
    it('builds consistent keys for same input', () => {
      const key1 = buildCacheKey('prefix', { a: 1, b: 2 })
      const key2 = buildCacheKey('prefix', { a: 1, b: 2 })
      expect(key1).toBe(key2)
    })

    it('builds different keys for different input', () => {
      const key1 = buildCacheKey('prefix', { a: 1 })
      const key2 = buildCacheKey('prefix', { a: 2 })
      expect(key1).not.toBe(key2)
    })

    it('includes prefix in key', () => {
      const key = buildCacheKey('my-prefix', 'data')
      expect(key).toMatch(/^my-prefix:/)
    })
  })

  describe('clearCache', () => {
    it('clears all entries', () => {
      setCache('a', 1, 60000)
      setCache('b', 2, 60000)
      clearCache()
      expect(getCached('a')).toBeUndefined()
      expect(getCached('b')).toBeUndefined()
    })
  })

  describe('TTL constants', () => {
    it('has reasonable TTL values', () => {
      expect(TTL.CV_ANALYSIS).toBeGreaterThan(0)
      expect(TTL.JOB_MATCH).toBeGreaterThan(0)
      expect(TTL.INTERVIEW_FEEDBACK).toBeLessThan(TTL.CV_ANALYSIS)
    })
  })
})
