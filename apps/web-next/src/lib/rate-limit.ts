import { type NextRequest } from 'next/server'

interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

// In-memory store for tracking timestamps per key (IP address)
const trackers = new Map<string, number[]>()

/**
 * Checks if a key has exceeded its rate limit.
 * Uses a sliding window algorithm to ensure precise limits.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  const windowStart = now - windowMs

  // Retrieve timestamps for the key
  let timestamps = trackers.get(key) || []

  // Prune timestamps that have fallen out of the sliding window
  timestamps = timestamps.filter((t) => t > windowStart)

  if (timestamps.length >= limit) {
    const oldestTimestamp = timestamps[0]
    const resetTime = oldestTimestamp + windowMs

    // Persist pruned timestamps
    trackers.set(key, timestamps)

    return {
      success: false,
      limit,
      remaining: 0,
      reset: resetTime,
    }
  }

  // Record current request timestamp
  timestamps.push(now)
  trackers.set(key, timestamps)

  return {
    success: true,
    limit,
    remaining: limit - timestamps.length,
    reset: now + windowMs,
  }
}

/**
 * Extracts the real client IP address from a NextRequest object,
 * parsing headers like x-forwarded-for and x-real-ip.
 */
export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim()
  }
  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp.trim()
  }
  return (request as any).ip || '127.0.0.1'
}
