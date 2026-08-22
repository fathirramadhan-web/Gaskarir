import { type NextRequest } from 'next/server'

interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

// In-memory store for tracking timestamps per key (IP address).
// Used when no Redis is configured (local dev / single instance).
const trackers = new Map<string, number[]>()

// Lazy Redis client — only used when UPSTASH_REDIS_REST_URL is set.
let redisConfig: { url: string; token: string } | null | undefined

function getRedisConfig(): { url: string; token: string } | null {
  if (redisConfig !== undefined) return redisConfig
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  redisConfig = url && token ? { url, token } : null
  return redisConfig
}

/**
 * Fixed-window counter via Upstash Redis REST pipeline (atomic INCR + EXPIRE).
 * Returns null when Redis is unavailable so caller falls back to memory.
 */
async function redisRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult | null> {
  const cfg = getRedisConfig()
  if (!cfg) return null
  try {
    const windowSec = Math.ceil(windowMs / 1000)
    const nowSec = Math.floor(Date.now() / 1000)
    const bucket = Math.floor(nowSec / windowSec)
    const rKey = `rl:${key}:${bucket}`
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}` },
      body: JSON.stringify([
        ['INCR', rKey],
        ['EXPIRE', rKey, String(windowSec * 2)],
      ]),
    })
    if (!res.ok) return null
    const json = (await res.json()) as { result: [number, number] }[]
    const count = json[0]?.result[0]
    if (typeof count !== 'number') return null
    const reset = (bucket + 1) * windowSec * 1000
    return {
      success: count <= limit,
      limit,
      remaining: Math.max(limit - count, 0),
      reset,
    }
  } catch {
    return null
  }
}

/**
 * Checks if a key has exceeded its rate limit.
 * Uses Upstash Redis when configured (multi-instance safe);
 * otherwise falls back to in-memory sliding window.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const viaRedis = await redisRateLimit(key, limit, windowMs)
  if (viaRedis) return viaRedis
  return memoryRateLimit(key, limit, windowMs)
}

/**
 * In-memory sliding window (fallback).
 */
export function memoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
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
 * @deprecated Use checkRateLimit (async, Redis-backed). Kept for compatibility.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  return memoryRateLimit(key, limit, windowMs)
}

/**
 * Extracts the real client IP address from a NextRequest object.
 * Prefers platform-provided IP (Vercel, Cloudflare) over client-controlled headers.
 */
export function getClientIp(request: NextRequest): string {
  // Vercel provides the client IP via request.ip (not x-forwarded-for)
  const vercelIp = (request as { ip?: string }).ip
  if (vercelIp) return vercelIp

  // Cloudflare provides the real client IP via cf-connecting-ip
  const cfIp = request.headers.get('cf-connecting-ip')
  if (cfIp) return cfIp.trim()

  // x-real-ip is typically set by nginx reverse proxy (overwrites, not appends)
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp.trim()

  // x-forwarded-for is client-controllable — use only as last resort
  // First entry is the original client IP; proxies append their own IPs after
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    const entries = forwardedFor.split(',').map(e => e.trim()).filter(Boolean)
    return entries[0] || '127.0.0.1'
  }

  return '127.0.0.1'
}
