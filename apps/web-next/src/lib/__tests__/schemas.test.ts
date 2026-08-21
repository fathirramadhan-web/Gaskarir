import { describe, it, expect } from 'vitest'
import {
  createInterviewSchema,
  feedbackSchema,
  createAssessmentSchema,
  loginSchema,
  paginationSchema,
  updateProfileSchema,
  cvTailorSchema,
  cvGenerateContentSchema,
  updateJobApplicationSchema,
} from '../schemas'

describe('Schemas', () => {
  describe('createInterviewSchema', () => {
    it('validates a valid interview input', () => {
      const result = createInterviewSchema.safeParse({
        jobTitle: 'Software Engineer',
        industry: 'technology',
      })
      expect(result.success).toBe(true)
    })

    it('rejects missing required fields', () => {
      const result = createInterviewSchema.safeParse({})
      expect(result.success).toBe(false)
    })

    it('rejects jobTitle that is too long', () => {
      const result = createInterviewSchema.safeParse({
        jobTitle: 'a'.repeat(201),
        industry: 'technology',
      })
      expect(result.success).toBe(false)
    })

    it('accepts optional fields', () => {
      const result = createInterviewSchema.safeParse({
        jobTitle: 'Software Engineer',
        industry: 'technology',
        companyName: 'Google',
        seniorityLevel: 'senior',
        interviewType: 'technical',
        questionCount: 15,
        language: 'en',
      })
      expect(result.success).toBe(true)
    })

    it('rejects invalid interviewType', () => {
      const result = createInterviewSchema.safeParse({
        jobTitle: 'Software Engineer',
        industry: 'technology',
        interviewType: 'invalid',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('feedbackSchema', () => {
    it('validates valid feedback input', () => {
      const result = feedbackSchema.safeParse({
        questionText: 'Tell me about yourself',
        questionType: 'behavioral',
        transcript: 'I am a software engineer...',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty transcript', () => {
      const result = feedbackSchema.safeParse({
        questionText: 'Tell me about yourself',
        questionType: 'behavioral',
        transcript: '',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('createAssessmentSchema', () => {
    it('validates valid assessment input', () => {
      const result = createAssessmentSchema.safeParse({
        sessionType: 'unified',
      })
      expect(result.success).toBe(true)
    })

    it('rejects invalid sessionType', () => {
      const result = createAssessmentSchema.safeParse({
        sessionType: 'invalid',
      })
      expect(result.success).toBe(false)
    })

    it('accepts optional language and companyName', () => {
      const result = createAssessmentSchema.safeParse({
        sessionType: 'working_principle',
        language: 'en',
        companyName: 'Google',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('loginSchema', () => {
    it('validates valid login input', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('rejects invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      })
      expect(result.success).toBe(false)
    })

    it('rejects short password', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: '12345',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('paginationSchema', () => {
    it('uses defaults for missing values', () => {
      const result = paginationSchema.parse({})
      expect(result.page).toBe(1)
      expect(result.limit).toBe(20)
    })

    it('uses defaults for null values (from searchParams.get)', () => {
      const result = paginationSchema.parse({ page: null, limit: null })
      expect(result.page).toBe(1)
      expect(result.limit).toBe(20)
    })

    it('parses string values from search params', () => {
      const result = paginationSchema.parse({ page: '3', limit: '50' })
      expect(result.page).toBe(3)
      expect(result.limit).toBe(50)
    })

    it('rejects limit over 100', () => {
      const result = paginationSchema.safeParse({ limit: 101 })
      expect(result.success).toBe(false)
    })

    it('rejects page less than 1', () => {
      const result = paginationSchema.safeParse({ page: 0 })
      expect(result.success).toBe(false)
    })
  })

  describe('updateProfileSchema', () => {
    it('validates partial updates', () => {
      const result = updateProfileSchema.safeParse({
        fullName: 'John Doe',
      })
      expect(result.success).toBe(true)
    })

    it('accepts empty update', () => {
      const result = updateProfileSchema.safeParse({})
      expect(result.success).toBe(true)
    })

    it('validates skills array', () => {
      const result = updateProfileSchema.safeParse({
        skills: ['React', 'TypeScript', 'Node.js'],
      })
      expect(result.success).toBe(true)
    })
  })

  describe('cvTailorSchema', () => {
    it('validates valid input', () => {
      const result = cvTailorSchema.safeParse({
        cvData: { name: 'John' },
        jobDescription: 'Looking for a developer',
      })
      expect(result.success).toBe(true)
    })

    it('rejects missing jobDescription', () => {
      const result = cvTailorSchema.safeParse({
        cvData: { name: 'John' },
      })
      expect(result.success).toBe(false)
    })
  })

  describe('cvGenerateContentSchema', () => {
    it('accepts builder object context and serializes it', () => {
      const result = cvGenerateContentSchema.parse({
        section: 'summary',
        context: { role: 'Frontend Developer', experience: [] },
        language: 'id',
      })

      expect(result.context).toBe(JSON.stringify({ role: 'Frontend Developer', experience: [] }))
    })

    it('accepts description sections used by the builder', () => {
      const result = cvGenerateContentSchema.safeParse({
        section: 'education_description',
        context: { degree: 'S1', institution: 'Universitas Indonesia' },
      })

      expect(result.success).toBe(true)
    })
  })

  describe('updateJobApplicationSchema', () => {
    it('validates status update', () => {
      const result = updateJobApplicationSchema.safeParse({
        status: 'interview',
      })
      expect(result.success).toBe(true)
    })

    it('rejects invalid status', () => {
      const result = updateJobApplicationSchema.safeParse({
        status: 'invalid_status',
      })
      expect(result.success).toBe(false)
    })
  })
})
