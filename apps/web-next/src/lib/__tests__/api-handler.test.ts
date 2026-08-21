import { describe, it, expect, vi } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'
import {
  ApiError,
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
  successResponse,
  errorResponse,
  apiHandler,
} from '../api-handler'
import { z } from 'zod'

describe('API Handler', () => {
  describe('Error classes', () => {
    it('ApiError stores statusCode, code, and message', () => {
      const err = new ApiError(422, 'TEST', 'test message')
      expect(err.statusCode).toBe(422)
      expect(err.code).toBe('TEST')
      expect(err.message).toBe('test message')
      expect(err.name).toBe('ApiError')
    })

    it('UnauthorizedError defaults to 401', () => {
      const err = new UnauthorizedError()
      expect(err.statusCode).toBe(401)
      expect(err.code).toBe('UNAUTHORIZED')
    })

    it('NotFoundError defaults to 404', () => {
      const err = new NotFoundError()
      expect(err.statusCode).toBe(404)
      expect(err.code).toBe('NOT_FOUND')
    })

    it('ForbiddenError defaults to 403', () => {
      const err = new ForbiddenError()
      expect(err.statusCode).toBe(403)
      expect(err.code).toBe('FORBIDDEN')
    })

    it('ValidationError uses 400', () => {
      const err = new ValidationError('bad input')
      expect(err.statusCode).toBe(400)
      expect(err.code).toBe('VALIDATION_ERROR')
      expect(err.message).toBe('bad input')
    })
  })

  describe('successResponse', () => {
    it('wraps data in { data } format', async () => {
      const res = successResponse({ foo: 'bar' })
      const json = await res.json()
      expect(json).toEqual({ data: { foo: 'bar' } })
      expect(res.status).toBe(200)
    })

    it('supports custom status code', async () => {
      const res = successResponse('created', 201)
      expect(res.status).toBe(201)
    })
  })

  describe('errorResponse', () => {
    it('returns error format with code and message', async () => {
      const res = errorResponse(400, 'BAD', 'bad request')
      const json = await res.json()
      expect(json).toEqual({ error: { code: 'BAD', message: 'bad request' } })
      expect(res.status).toBe(400)
    })
  })

  describe('apiHandler', () => {
    const mockRequest = new NextRequest('http://localhost/api/test')
    const mockContext = { params: Promise.resolve({}) }

    it('passes through NextResponse from handler', async () => {
      const handler = apiHandler(async () => {
        return NextResponse.json({ custom: true }, { status: 201 })
      })

      const res = await handler(mockRequest, mockContext)
      const json = await res.json()
      expect(json).toEqual({ custom: true })
      expect(res.status).toBe(201)
    })

    it('wraps { data } return in successResponse', async () => {
      const handler = apiHandler(async () => {
        return { data: { id: 1 } }
      })

      const res = await handler(mockRequest, mockContext)
      const json = await res.json()
      expect(json).toEqual({ data: { id: 1 } })
      expect(res.status).toBe(200)
    })

    it('handles ApiError with correct status', async () => {
      const handler = apiHandler(async () => {
        throw new NotFoundError('Resource missing')
      })

      const res = await handler(mockRequest, mockContext)
      const json = await res.json()
      expect(json.error.code).toBe('NOT_FOUND')
      expect(json.error.message).toBe('Resource missing')
      expect(res.status).toBe(404)
    })

    it('handles ZodError with 400', async () => {
      const schema = z.object({ name: z.string() })
      const handler = apiHandler(async () => {
        schema.parse({ name: 123 })
        return { data: null }
      })

      const res = await handler(mockRequest, mockContext)
      const json = await res.json()
      expect(json.error.code).toBe('VALIDATION_ERROR')
      expect(res.status).toBe(400)
    })

    it('handles unknown errors with 500', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const handler = apiHandler(async () => {
        throw new Error('unexpected')
      })

      const res = await handler(mockRequest, mockContext)
      const json = await res.json()
      expect(json.error.code).toBe('INTERNAL_ERROR')
      expect(res.status).toBe(500)
      consoleSpy.mockRestore()
    })
  })
})
