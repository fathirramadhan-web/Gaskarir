import { describe, it, expect } from 'vitest'
import {
  validateString,
  validateEmail,
  validatePassword,
  validateNumber,
  validateEnum,
  validateStringArray,
  ValidationError,
} from '../utils/validation'

describe('Validation', () => {
  describe('validateString', () => {
    it('returns trimmed string for valid input', () => {
      expect(validateString('  hello  ', { label: 'Name' })).toBe('hello')
    })

    it('throws for missing required field', () => {
      expect(() => validateString(undefined, { label: 'Name' })).toThrow(ValidationError)
    })

    it('returns undefined for optional missing field', () => {
      expect(validateString(undefined, { label: 'Name', optional: true })).toBeUndefined()
    })

    it('throws for too short string', () => {
      expect(() => validateString('ab', { label: 'Name', min: 3 })).toThrow()
    })

    it('throws for too long string', () => {
      expect(() => validateString('abcdef', { label: 'Name', max: 3 })).toThrow()
    })
  })

  describe('validateEmail', () => {
    it('returns lowercased email', () => {
      expect(validateEmail('User@Example.COM')).toBe('user@example.com')
    })

    it('throws for invalid email', () => {
      expect(() => validateEmail('not-an-email')).toThrow(ValidationError)
    })

    it('throws for missing email', () => {
      expect(() => validateEmail(null)).toThrow(ValidationError)
    })
  })

  describe('validatePassword', () => {
    it('returns valid password', () => {
      expect(validatePassword('password123')).toBe('password123')
    })

    it('throws for short password', () => {
      expect(() => validatePassword('12345')).toThrow(ValidationError)
    })

    it('throws for missing password', () => {
      expect(() => validatePassword('')).toThrow(ValidationError)
    })
  })

  describe('validateNumber', () => {
    it('returns valid number', () => {
      expect(validateNumber(42, { label: 'Count' })).toBe(42)
    })

    it('parses string to number', () => {
      expect(validateNumber('42', { label: 'Count' })).toBe(42)
    })

    it('throws for NaN', () => {
      expect(() => validateNumber('abc', { label: 'Count' })).toThrow(ValidationError)
    })

    it('throws for below min', () => {
      expect(() => validateNumber(0, { label: 'Count', min: 1 })).toThrow()
    })

    it('throws for above max', () => {
      expect(() => validateNumber(100, { label: 'Count', max: 50 })).toThrow()
    })

    it('returns undefined for optional missing', () => {
      expect(validateNumber(undefined, { label: 'Count', optional: true })).toBeUndefined()
    })
  })

  describe('validateEnum', () => {
    const allowed = ['a', 'b', 'c'] as const

    it('returns valid value', () => {
      expect(validateEnum('a', allowed, 'Type')).toBe('a')
    })

    it('throws for invalid value', () => {
      expect(() => validateEnum('d', allowed, 'Type')).toThrow(ValidationError)
    })

    it('returns undefined for optional missing', () => {
      expect(validateEnum(undefined, allowed, 'Type', { optional: true })).toBeUndefined()
    })
  })

  describe('validateStringArray', () => {
    it('returns valid array', () => {
      expect(validateStringArray(['a', 'b'], { label: 'Tags' })).toEqual(['a', 'b'])
    })

    it('throws for non-array', () => {
      expect(() => validateStringArray('not-array', { label: 'Tags' })).toThrow()
    })

    it('throws for too many items', () => {
      expect(() => validateStringArray(['a', 'b', 'c'], { label: 'Tags', maxItems: 2 })).toThrow()
    })

    it('returns undefined for optional missing', () => {
      expect(validateStringArray(undefined, { label: 'Tags', optional: true })).toBeUndefined()
    })
  })
})
