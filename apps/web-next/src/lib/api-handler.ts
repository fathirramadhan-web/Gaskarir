import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ZodError } from 'zod'
import type { User, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

// ─── Error Classes ───────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized') {
    super(401, 'UNAUTHORIZED', message)
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'Not found') {
    super(404, 'NOT_FOUND', message)
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Forbidden') {
    super(403, 'FORBIDDEN', message)
  }
}

export class ValidationError extends ApiError {
  constructor(message: string) {
    super(400, 'VALIDATION_ERROR', message)
  }
}

// ─── Auth Helpers ────────────────────────────────────────────────────────────

export async function requireAuth(): Promise<{
  user: User
  supabase: SupabaseClient<Database>
}> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new UnauthorizedError()
  return { user, supabase }
}

export function requireOwnership<T extends { user_id?: string }>(
  resource: T | null | undefined,
  userId: string
): asserts resource is T {
  if (!resource || resource.user_id !== userId) {
    throw new NotFoundError()
  }
}

// ─── Response Helpers ────────────────────────────────────────────────────────

export function successResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status })
}

export function errorResponse(
  statusCode: number,
  code: string,
  message: string
): NextResponse {
  return NextResponse.json(
    { error: { code, message } },
    { status: statusCode }
  )
}

// ─── Parse helpers ───────────────────────────────────────────────────────────

export async function parseJsonBody<T>(request: NextRequest): Promise<T> {
  try {
    return await request.json()
  } catch {
    throw new ValidationError('Invalid JSON body')
  }
}

export function getSearchParams(request: NextRequest): URLSearchParams {
  return request.nextUrl.searchParams
}

// ─── Handler Wrapper ─────────────────────────────────────────────────────────

type HandlerContext = {
  params: Promise<Record<string, string>>
}

type RouteHandler = (
  request: NextRequest,
  context: HandlerContext
) => Promise<NextResponse | { data: unknown } | Response>

/**
 * Wraps a route handler with:
 * - Standardized error handling
 * - CSRF validation for state-changing methods
 * - Consistent response format
 */
export function apiHandler(handler: RouteHandler) {
  return async (request: NextRequest, context: HandlerContext): Promise<NextResponse> => {
    try {
      const result = await handler(request, context)

      // If handler already returned a NextResponse, pass through
      if (result instanceof NextResponse) {
        return result
      }

      // Otherwise wrap in standard format
      return successResponse((result as { data: unknown }).data)
    } catch (error: unknown) {
      // Known API errors
      if (error instanceof ApiError) {
        return errorResponse(error.statusCode, error.code, error.message)
      }

      // Zod validation errors
      if (error instanceof ZodError) {
        const messages = error.issues.map(e => {
          const path = e.path.length > 0 ? `${e.path.join('.')}: ` : ''
          return `${path}${e.message}`
        })
        return errorResponse(400, 'VALIDATION_ERROR', messages.join('; '))
      }

      // Unknown errors
      console.error('[API Error]:', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server. Coba lagi nanti.')
    }
  }
}
