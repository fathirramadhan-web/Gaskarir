import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

// Helper to determine the rate limiting category and limit per minute
function getRateLimitConfig(pathname: string): { category: string; limit: number } {
  if (pathname.startsWith('/api/cv/analyze')) {
    return { category: 'cv-analyze', limit: 10 }
  }
  if (pathname.startsWith('/api/cv/generate-content')) {
    return { category: 'cv-generate', limit: 10 }
  }
  if (pathname.startsWith('/api/tts')) {
    return { category: 'tts', limit: 15 } // Allow slightly more for speech interactions during mock interview
  }
  if (pathname.startsWith('/api/jobs/search')) {
    return { category: 'jobs-search', limit: 10 }
  }
  if (pathname.startsWith('/api/resumes/extract')) {
    return { category: 'resumes-extract', limit: 10 }
  }
  
  // Regex to match dynamic interview sub-resources
  if (/^\/api\/interviews\/[^/]+\/feedback$/.test(pathname)) {
    return { category: 'interview-feedback', limit: 15 }
  }
  if (/^\/api\/interviews\/[^/]+\/qna$/.test(pathname)) {
    return { category: 'interview-qna', limit: 15 }
  }
  if (/^\/api\/interviews\/[^/]+\/example$/.test(pathname)) {
    return { category: 'interview-example', limit: 10 }
  }
  if (/^\/api\/interviews\/[^/]+\/acknowledge$/.test(pathname)) {
    return { category: 'interview-acknowledge', limit: 10 }
  }

  // Fallback for all other general API routes
  return { category: 'general', limit: 60 }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Apply rate limiting only to API routes
  if (pathname.startsWith('/api')) {
    const { category, limit } = getRateLimitConfig(pathname)
    const ip = getClientIp(request)
    const rateLimitKey = `rate-limit:${category}:${ip}`
    const windowMs = 60 * 1000 // 1 minute window

    const result = rateLimit(rateLimitKey, limit, windowMs)

    // If rate limit exceeded, return HTTP 429
    if (!result.success) {
      const response = NextResponse.json(
        { error: 'Waduh, pelan-pelan ya! Kamu udah kebanyakan ngirim request nih, coba lagi nanti. 🚀' },
        { status: 429 }
      )
      response.headers.set('X-RateLimit-Limit', result.limit.toString())
      response.headers.set('X-RateLimit-Remaining', result.remaining.toString())
      response.headers.set('X-RateLimit-Reset', Math.ceil(result.reset / 1000).toString())
      return response
    }

    // Proceed to update session and attach rate-limiting headers to response
    const response = await updateSession(request)
    response.headers.set('X-RateLimit-Limit', result.limit.toString())
    response.headers.set('X-RateLimit-Remaining', result.remaining.toString())
    response.headers.set('X-RateLimit-Reset', Math.ceil(result.reset / 1000).toString())
    return response
  }

  // Default path: let updateSession handle page routing and redirects
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets (SVG, PNG, JPG, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
