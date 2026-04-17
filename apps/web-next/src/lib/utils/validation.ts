/**
 * Centralized Input Validation Utilities
 *
 * All API routes should use these helpers to validate incoming data
 * before passing it to services. This ensures consistent error messages
 * and prevents invalid or malicious data from reaching the database.
 */

// ─── Custom Error ─────────────────────────────────────────────────────────────

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

// ─── String Validators ────────────────────────────────────────────────────────

/**
 * Validate and sanitize a string field.
 * Returns the trimmed string or throws ValidationError.
 */
export function validateString(
  value: unknown,
  opts: { label: string; min?: number; max?: number; optional?: boolean }
): string | undefined {
  if (value === undefined || value === null || value === '') {
    if (opts.optional) return undefined
    throw new ValidationError(`${opts.label} wajib diisi`)
  }

  if (typeof value !== 'string') {
    throw new ValidationError(`${opts.label} harus berupa teks`)
  }

  const trimmed = value.trim()

  if (!trimmed && !opts.optional) {
    throw new ValidationError(`${opts.label} wajib diisi`)
  }

  if (!trimmed && opts.optional) return undefined

  if (opts.min && trimmed.length < opts.min) {
    throw new ValidationError(`${opts.label} minimal ${opts.min} karakter`)
  }

  if (opts.max && trimmed.length > opts.max) {
    throw new ValidationError(`${opts.label} maksimal ${opts.max} karakter`)
  }

  return trimmed
}

/**
 * Sanitize a string — trim and collapse excessive whitespace.
 */
export function sanitizeString(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

// ─── Email Validator ──────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validate email format.
 * Returns the lowercased, trimmed email or throws ValidationError.
 */
export function validateEmail(value: unknown): string {
  if (!value || typeof value !== 'string') {
    throw new ValidationError('Email wajib diisi')
  }

  const email = value.trim().toLowerCase()

  if (!EMAIL_REGEX.test(email)) {
    throw new ValidationError('Format email tidak valid')
  }

  if (email.length > 320) {
    throw new ValidationError('Email terlalu panjang')
  }

  return email
}

// ─── Password Validator ───────────────────────────────────────────────────────

/**
 * Validate password strength.
 * Returns the password string or throws ValidationError.
 */
export function validatePassword(value: unknown): string {
  if (!value || typeof value !== 'string') {
    throw new ValidationError('Password wajib diisi')
  }

  if (value.length < 6) {
    throw new ValidationError('Password minimal 6 karakter')
  }

  if (value.length > 128) {
    throw new ValidationError('Password maksimal 128 karakter')
  }

  return value
}

// ─── Number Validator ─────────────────────────────────────────────────────────

/**
 * Validate a numeric field.
 * Returns the number or throws ValidationError.
 */
export function validateNumber(
  value: unknown,
  opts: { label: string; min?: number; max?: number; optional?: boolean }
): number | undefined {
  if (value === undefined || value === null) {
    if (opts.optional) return undefined
    throw new ValidationError(`${opts.label} wajib diisi`)
  }

  const num = typeof value === 'string' ? Number(value) : value

  if (typeof num !== 'number' || isNaN(num)) {
    throw new ValidationError(`${opts.label} harus berupa angka`)
  }

  if (opts.min !== undefined && num < opts.min) {
    throw new ValidationError(`${opts.label} minimal ${opts.min}`)
  }

  if (opts.max !== undefined && num > opts.max) {
    throw new ValidationError(`${opts.label} maksimal ${opts.max}`)
  }

  return num
}

// ─── Enum Validator ───────────────────────────────────────────────────────────

/**
 * Validate that a value is one of the allowed enum values.
 * Returns the value or throws ValidationError.
 */
export function validateEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
  opts?: { optional?: boolean }
): T | undefined {
  if (value === undefined || value === null || value === '') {
    if (opts?.optional) return undefined
    throw new ValidationError(`${label} wajib diisi`)
  }

  if (typeof value !== 'string') {
    throw new ValidationError(`${label} harus berupa teks`)
  }

  if (!allowed.includes(value as T)) {
    throw new ValidationError(`${label} tidak valid. Pilihan: ${allowed.join(', ')}`)
  }

  return value as T
}

// ─── Array Validator ──────────────────────────────────────────────────────────

/**
 * Validate an array of strings.
 * Returns the validated array or throws ValidationError.
 */
export function validateStringArray(
  value: unknown,
  opts: { label: string; maxItems?: number; maxItemLength?: number; optional?: boolean }
): string[] | undefined {
  if (value === undefined || value === null) {
    if (opts.optional) return undefined
    throw new ValidationError(`${opts.label} wajib diisi`)
  }

  if (!Array.isArray(value)) {
    throw new ValidationError(`${opts.label} harus berupa array`)
  }

  if (opts.maxItems && value.length > opts.maxItems) {
    throw new ValidationError(`${opts.label} maksimal ${opts.maxItems} item`)
  }

  const maxLen = opts.maxItemLength || 200

  for (const item of value) {
    if (typeof item !== 'string') {
      throw new ValidationError(`Setiap item di ${opts.label} harus berupa teks`)
    }
    if (item.length > maxLen) {
      throw new ValidationError(`Item di ${opts.label} maksimal ${maxLen} karakter`)
    }
  }

  return value.map(item => item.trim()).filter(Boolean)
}

// ─── File Upload Validator ────────────────────────────────────────────────────

/**
 * Validate an uploaded file's type and size.
 * Throws ValidationError if invalid.
 */
export function validateFileUpload(
  file: File | null | undefined,
  opts: {
    allowedTypes: string[]
    maxSizeBytes: number
    label?: string
  }
): File {
  const label = opts.label || 'File'

  if (!file) {
    throw new ValidationError(`${label} wajib diupload`)
  }

  // Check MIME type
  if (!opts.allowedTypes.includes(file.type)) {
    const extensions = opts.allowedTypes
      .map(t => t.split('/')[1]?.toUpperCase())
      .filter(Boolean)
      .join(', ')
    throw new ValidationError(
      `${label} harus berupa ${extensions}`
    )
  }

  // Check size
  const maxMB = Math.round(opts.maxSizeBytes / (1024 * 1024))
  if (file.size > opts.maxSizeBytes) {
    throw new ValidationError(`Ukuran ${label.toLowerCase()} maksimal ${maxMB}MB`)
  }

  // Check non-empty
  if (file.size === 0) {
    throw new ValidationError(`${label} kosong`)
  }

  return file
}

// ─── Constants ────────────────────────────────────────────────────────────────

/** Allowed MIME types for resume uploads */
export const RESUME_ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
]

/** Allowed MIME types for avatar uploads */
export const AVATAR_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

/** Max resume file size: 5MB */
export const RESUME_MAX_SIZE = 5 * 1024 * 1024

/** Max avatar file size: 2MB */
export const AVATAR_MAX_SIZE = 2 * 1024 * 1024

/** Valid experience levels */
export const EXPERIENCE_LEVELS = [
  'intern', 'fresh', 'junior', 'mid', 'senior', 'lead', 'manager', 'director',
  'Fresh Graduate', 'Junior', 'Mid-level', 'Senior',
] as const

/** Valid interview types */
export const INTERVIEW_TYPES = ['behavioral', 'technical', 'mixed'] as const

/** Valid interview statuses */
export const INTERVIEW_STATUSES = ['setup', 'in_progress', 'completed', 'cancelled'] as const

/** Valid industries */
export const INDUSTRIES = [
  'technology', 'finance', 'healthcare', 'education', 'creative',
  'legal', 'engineering', 'marketing', 'hospitality', 'government', 'other',
] as const
