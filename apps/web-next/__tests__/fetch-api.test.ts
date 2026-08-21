// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock document.cookie for CSRF token
const mockCookie = 'csrf_token=abc123'
Object.defineProperty(document, 'cookie', {
  get: () => mockCookie,
  configurable: true,
})

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

// Import after mocking
const { fetchApi, fetchApiBlob } = await import('@/lib/fetch-api')

describe('fetchApi', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('should return data from successful JSON response', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: { name: 'Test' } }),
    })

    const result = await fetchApi('/api/test')
    expect(result).toEqual({ name: 'Test' })
  })

  it('should return raw json if no data field', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ name: 'Raw' }),
    })

    const result = await fetchApi('/api/test')
    expect(result).toEqual({ name: 'Raw' })
  })

  it('should throw error on non-ok response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ error: 'Bad request' }),
    })

    await expect(fetchApi('/api/test')).rejects.toThrow('Bad request')
  })

  it('should throw error with nested error.message', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }),
    })

    await expect(fetchApi('/api/test')).rejects.toThrow('Unauthorized')
  })

  it('should include CSRF header for POST requests', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: 'ok' }),
    })

    await fetchApi('/api/test', { method: 'POST', body: '{"key":"value"}' })

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('X-CSRF-Token')).toBe('abc123')
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('should include CSRF header for PUT requests', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: 'ok' }),
    })

    await fetchApi('/api/test', { method: 'PUT', body: '{}' })

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('X-CSRF-Token')).toBe('abc123')
  })

  it('should include CSRF header for DELETE requests', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: 'ok' }),
    })

    await fetchApi('/api/test', { method: 'DELETE' })

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('X-CSRF-Token')).toBe('abc123')
  })

  it('should NOT include CSRF header for GET requests', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: 'ok' }),
    })

    await fetchApi('/api/test')

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('X-CSRF-Token')).toBeNull()
  })

  it('should not override existing Content-Type header', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ data: 'ok' }),
    })

    const customHeaders = new Headers({ 'Content-Type': 'multipart/form-data' })
    await fetchApi('/api/test', { method: 'POST', body: '{}', headers: customHeaders })

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('Content-Type')).toBe('multipart/form-data')
  })
})

describe('fetchApiBlob', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('should return blob on success', async () => {
    const mockBlob = new Blob(['audio data'], { type: 'audio/mpeg' })
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      blob: () => Promise.resolve(mockBlob),
    })

    const result = await fetchApiBlob('/api/tts')
    expect(result).toBe(mockBlob)
  })

  it('should throw error on non-ok response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ error: 'Server error' }),
    })

    await expect(fetchApiBlob('/api/tts')).rejects.toThrow('Server error')
  })

  it('should include CSRF header for POST blob requests', async () => {
    const mockBlob = new Blob(['data'])
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      blob: () => Promise.resolve(mockBlob),
    })

    await fetchApiBlob('/api/tts', { method: 'POST', body: '{}' })

    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers as Headers
    expect(headers.get('X-CSRF-Token')).toBe('abc123')
  })
})
