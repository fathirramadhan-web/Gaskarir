'use client'

/**
 * Get CSRF token from cookie (for double-submit pattern)
 */
function getCsrfToken(): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ''
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback

  const data = payload as { error?: unknown; message?: unknown }
  if (typeof data.error === 'string') return data.error
  if (data.error && typeof data.error === 'object') {
    const error = data.error as { message?: unknown; code?: unknown }
    if (typeof error.message === 'string') return error.message
    if (typeof error.code === 'string') return error.code
  }
  if (typeof data.message === 'string') return data.message

  return fallback
}

function withApiHeaders(options: RequestInit): Headers {
  const method = (options.method || 'GET').toUpperCase()
  const headers = new Headers(options.headers)

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    if (!headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', getCsrfToken())
    }
    if (!headers.has('Content-Type') && typeof options.body === 'string') {
      headers.set('Content-Type', 'application/json')
    }
  }

  return headers
}

async function readApiError(res: Response): Promise<string> {
  const fallback = `Request failed (${res.status})`
  const contentType = res.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    const json = await res.json().catch(() => null)
    return getErrorMessage(json, fallback)
  }

  const text = await res.text().catch(() => '')
  return text.trim() || fallback
}

/**
 * Fetch wrapper that automatically includes CSRF token for state-changing requests.
 * Use this instead of raw fetch() for all API calls.
 */
export async function fetchApi<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = withApiHeaders(options)
  const res = await fetch(url, { ...options, headers })
  const json = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(getErrorMessage(json, `Request failed (${res.status})`))
  }

  return json?.data !== undefined ? json.data : json
}

/**
 * Fetch wrapper for API endpoints that return files/blobs.
 */
export async function fetchApiBlob(
  url: string,
  options: RequestInit = {}
): Promise<Blob> {
  const headers = withApiHeaders(options)
  const res = await fetch(url, { ...options, headers })

  if (!res.ok) {
    throw new Error(await readApiError(res))
  }

  return res.blob()
}
