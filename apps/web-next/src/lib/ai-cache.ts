import crypto from 'crypto'

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const cache = new Map<string, CacheEntry<unknown>>()
const MAX_ENTRIES = 500

function hashKey(input: unknown): string {
  const str = typeof input === 'string' ? input : JSON.stringify(input)
  return crypto.createHash('sha256').update(str).digest('hex')
}

/**
 * Get a cached value by key. Returns undefined if missing or expired.
 */
export function getCached<T>(key: string): T | undefined {
  const entry = cache.get(key) as CacheEntry<T> | undefined
  if (!entry) return undefined
  if (Date.now() > entry.expiresAt) {
    cache.delete(key)
    return undefined
  }
  return entry.value
}

/**
 * Set a cached value with a TTL in milliseconds.
 */
export function setCache<T>(key: string, value: T, ttlMs: number): void {
  // Evict oldest entries if at capacity
  if (cache.size >= MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value
    if (oldestKey) cache.delete(oldestKey)
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs })
}

/**
 * Build a cache key from a prefix and params object.
 * When userId is provided, the key is scoped to that user to prevent cross-user cache leaks.
 */
export function buildCacheKey(prefix: string, params: unknown, userId?: string): string {
  const input = userId ? { ...((typeof params === 'object' && params !== null) ? params as Record<string, unknown> : { _value: params }), _uid: userId } : params
  return `${prefix}:${hashKey(input)}`
}

/**
 * Clear all cached entries.
 */
export function clearCache(): void {
  cache.clear()
}

// TTL constants
export const TTL = {
  CV_ANALYSIS: 60 * 60 * 1000,      // 1 hour
  JOB_MATCH: 60 * 60 * 1000,        // 1 hour
  RESUME_EXTRACTION: 60 * 60 * 1000, // 1 hour
  CV_TAILOR: 30 * 60 * 1000,        // 30 minutes
  INTERVIEW_FEEDBACK: 5 * 60 * 1000, // 5 minutes
} as const
