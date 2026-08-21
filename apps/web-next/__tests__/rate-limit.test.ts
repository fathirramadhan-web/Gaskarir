import { describe, it, expect, vi, beforeEach } from 'vitest'
import { rateLimit } from '@/lib/rate-limit'

describe('rateLimit', () => {
  beforeEach(() => {
    // Clear the in-memory store between tests by calling with a fresh module
    vi.useFakeTimers()
  })

  it('should allow requests within the limit', () => {
    const result = rateLimit('test-key-1', 5, 60000)
    expect(result.success).toBe(true)
    expect(result.remaining).toBe(4)
    expect(result.limit).toBe(5)
  })

  it('should track multiple requests and decrement remaining', () => {
    rateLimit('test-key-2', 3, 60000)
    rateLimit('test-key-2', 3, 60000)
    const result = rateLimit('test-key-2', 3, 60000)
    expect(result.success).toBe(true)
    expect(result.remaining).toBe(0)
  })

  it('should block requests when limit is exceeded', () => {
    for (let i = 0; i < 3; i++) {
      rateLimit('test-key-3', 3, 60000)
    }
    const result = rateLimit('test-key-3', 3, 60000)
    expect(result.success).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('should use separate counters for different keys', () => {
    rateLimit('key-a', 2, 60000)
    rateLimit('key-a', 2, 60000)

    const resultA = rateLimit('key-a', 2, 60000)
    expect(resultA.success).toBe(false)

    const resultB = rateLimit('key-b', 2, 60000)
    expect(resultB.success).toBe(true)
    expect(resultB.remaining).toBe(1)
  })

  it('should reset after window expires', () => {
    const now = Date.now()
    vi.setSystemTime(now)

    for (let i = 0; i < 3; i++) {
      rateLimit('test-key-4', 3, 1000)
    }

    const blocked = rateLimit('test-key-4', 3, 1000)
    expect(blocked.success).toBe(false)

    // Advance time past the window
    vi.setSystemTime(now + 1100)

    const allowed = rateLimit('test-key-4', 3, 1000)
    expect(allowed.success).toBe(true)
    expect(allowed.remaining).toBe(2)
  })

  it('should return correct reset time', () => {
    const result = rateLimit('test-key-5', 5, 60000)
    expect(result.reset).toBeGreaterThan(Date.now())
  })

  it('should handle limit of 1', () => {
    const first = rateLimit('test-key-6', 1, 60000)
    expect(first.success).toBe(true)
    expect(first.remaining).toBe(0)

    const second = rateLimit('test-key-6', 1, 60000)
    expect(second.success).toBe(false)
  })

  it('should handle sliding window correctly', () => {
    const now = Date.now()
    vi.setSystemTime(now)

    // Fill up the limit
    rateLimit('test-key-7', 2, 1000)
    rateLimit('test-key-7', 2, 1000)

    const blocked = rateLimit('test-key-7', 2, 1000)
    expect(blocked.success).toBe(false)

    // Advance time so first request falls out of window
    vi.setSystemTime(now + 500)
    // Still blocked (both still in window)
    const stillBlocked = rateLimit('test-key-7', 2, 1000)
    expect(stillBlocked.success).toBe(false)

    // Advance past the first request's window
    vi.setSystemTime(now + 1100)
    const allowed = rateLimit('test-key-7', 2, 1000)
    expect(allowed.success).toBe(true)
  })
})
