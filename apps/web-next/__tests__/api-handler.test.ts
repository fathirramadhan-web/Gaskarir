import { describe, it, expect, vi } from 'vitest'
import {
  ApiError,
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
  successResponse,
  errorResponse,
} from '@/lib/api-handler'

describe('API Handler', () => {
  describe('Error Classes', () => {
    it('ApiError should have correct properties', () => {
      const error = new ApiError(400, 'BAD_REQUEST', 'Invalid input')
      expect(error.statusCode).toBe(400)
      expect(error.code).toBe('BAD_REQUEST')
      expect(error.message).toBe('Invalid input')
      expect(error.name).toBe('ApiError')
    })

    it('UnauthorizedError should default to 401', () => {
      const error = new UnauthorizedError()
      expect(error.statusCode).toBe(401)
      expect(error.code).toBe('UNAUTHORIZED')
      expect(error.message).toBe('Unauthorized')
    })

    it('UnauthorizedError should accept custom message', () => {
      const error = new UnauthorizedError('Silakan login dulu')
      expect(error.statusCode).toBe(401)
      expect(error.message).toBe('Silakan login dulu')
    })

    it('NotFoundError should default to 404', () => {
      const error = new NotFoundError()
      expect(error.statusCode).toBe(404)
      expect(error.code).toBe('NOT_FOUND')
      expect(error.message).toBe('Not found')
    })

    it('NotFoundError should accept custom message', () => {
      const error = new NotFoundError('Data tidak ditemukan')
      expect(error.statusCode).toBe(404)
      expect(error.message).toBe('Data tidak ditemukan')
    })

    it('ForbiddenError should default to 403', () => {
      const error = new ForbiddenError()
      expect(error.statusCode).toBe(403)
      expect(error.code).toBe('FORBIDDEN')
      expect(error.message).toBe('Forbidden')
    })

    it('ValidationError should default to 400', () => {
      const error = new ValidationError('Field wajib diisi')
      expect(error.statusCode).toBe(400)
      expect(error.code).toBe('VALIDATION_ERROR')
      expect(error.message).toBe('Field wajib diisi')
    })
  })

  describe('successResponse', () => {
    it('should return 200 by default', () => {
      const response = successResponse({ name: 'Test' })
      expect(response.status).toBe(200)
    })

    it('should return custom status', () => {
      const response = successResponse({ id: '123' }, 201)
      expect(response.status).toBe(201)
    })
  })

  describe('errorResponse', () => {
    it('should return correct status and error format', () => {
      const response = errorResponse(400, 'VALIDATION_ERROR', 'Invalid input')
      expect(response.status).toBe(400)
    })

    it('should handle 500 errors', () => {
      const response = errorResponse(500, 'INTERNAL_ERROR', 'Server error')
      expect(response.status).toBe(500)
    })
  })
})
