import { describe, it, expect } from 'vitest'
import {
  createInterviewSchema,
  updateInterviewSchema,
  feedbackSchema,
  createAssessmentSchema,
  cvTailorSchema,
  cvTranslateSchema,
  cvGenerateContentSchema,
  jobSearchSchema,
  createJobApplicationSchema,
  saveJobSchema,
  updateProfileSchema,
  onboardingSchema,
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  paginationSchema,
} from './schemas'

// ─── Interview Schemas ───────────────────────────────────────────────────────

describe('createInterviewSchema', () => {
  const validInput = {
    jobTitle: 'Frontend Developer',
    industry: 'Technology',
  }

  it('accepts minimal valid input', () => {
    const result = createInterviewSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it('accepts full valid input', () => {
    const result = createInterviewSchema.safeParse({
      ...validInput,
      companyName: 'Acme Corp',
      seniorityLevel: 'mid',
      jobDescription: 'Build UI components',
      interviewType: 'technical',
      questionCount: 10,
      resumeId: '550e8400-e29b-41d4-a716-446655440000',
      language: 'en',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty jobTitle', () => {
    const result = createInterviewSchema.safeParse({ ...validInput, jobTitle: '' })
    expect(result.success).toBe(false)
  })

  it('rejects missing industry', () => {
    const result = createInterviewSchema.safeParse({ jobTitle: 'Dev' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid interviewType', () => {
    const result = createInterviewSchema.safeParse({
      ...validInput,
      interviewType: 'invalid',
    })
    expect(result.success).toBe(false)
  })

  it('rejects questionCount > 50', () => {
    const result = createInterviewSchema.safeParse({
      ...validInput,
      questionCount: 51,
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid resumeId format', () => {
    const result = createInterviewSchema.safeParse({
      ...validInput,
      resumeId: 'not-a-uuid',
    })
    expect(result.success).toBe(false)
  })
})

describe('updateInterviewSchema', () => {
  it('accepts partial update', () => {
    const result = updateInterviewSchema.safeParse({ status: 'in_progress' })
    expect(result.success).toBe(true)
  })

  it('accepts empty object', () => {
    const result = updateInterviewSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('rejects invalid status', () => {
    const result = updateInterviewSchema.safeParse({ status: 'invalid' })
    expect(result.success).toBe(false)
  })
})

describe('feedbackSchema', () => {
  const validInput = {
    questionText: 'Tell me about yourself',
    questionType: 'behavioral',
    transcript: 'I am a software developer with 5 years of experience.',
  }

  it('accepts valid input', () => {
    expect(feedbackSchema.safeParse(validInput).success).toBe(true)
  })

  it('rejects empty transcript', () => {
    expect(feedbackSchema.safeParse({ ...validInput, transcript: '' }).success).toBe(false)
  })

  it('rejects durationSeconds > 3600', () => {
    expect(feedbackSchema.safeParse({ ...validInput, durationSeconds: 3601 }).success).toBe(false)
  })
})

// ─── Assessment Schemas ──────────────────────────────────────────────────────

describe('createAssessmentSchema', () => {
  it('accepts valid session types', () => {
    for (const sessionType of ['working_principle', 'cognitive_iq', 'papi_kostick', 'unified']) {
      expect(createAssessmentSchema.safeParse({ sessionType }).success).toBe(true)
    }
  })

  it('rejects invalid session type', () => {
    expect(createAssessmentSchema.safeParse({ sessionType: 'invalid' }).success).toBe(false)
  })

  it('accepts optional language and companyName', () => {
    const result = createAssessmentSchema.safeParse({
      sessionType: 'unified',
      language: 'id',
      companyName: 'Tech Corp',
    })
    expect(result.success).toBe(true)
  })
})

// ─── CV Schemas ──────────────────────────────────────────────────────────────

describe('cvTailorSchema', () => {
  it('accepts valid input', () => {
    const result = cvTailorSchema.safeParse({
      cvData: { name: 'John' },
      jobDescription: 'Looking for a developer',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty jobDescription', () => {
    const result = cvTailorSchema.safeParse({
      cvData: {},
      jobDescription: '',
    })
    expect(result.success).toBe(false)
  })
})

describe('cvTranslateSchema', () => {
  it('accepts valid input', () => {
    expect(cvTranslateSchema.safeParse({ text: 'Hello world' }).success).toBe(true)
  })

  it('accepts targetLang', () => {
    expect(cvTranslateSchema.safeParse({ text: 'Hello', targetLang: 'id' }).success).toBe(true)
  })

  it('rejects invalid targetLang', () => {
    expect(cvTranslateSchema.safeParse({ text: 'Hello', targetLang: 'fr' }).success).toBe(false)
  })
})

describe('cvGenerateContentSchema', () => {
  it('accepts valid section values', () => {
    const sections = [
      'summary', 'experience', 'skills', 'projects',
      'education_description', 'experience_description', 'organization_description',
    ]
    for (const section of sections) {
      expect(cvGenerateContentSchema.safeParse({ section, context: 'some context' }).success).toBe(true)
    }
  })

  it('rejects invalid section', () => {
    expect(cvGenerateContentSchema.safeParse({ section: 'invalid', context: 'test' }).success).toBe(false)
  })

  it('preprocesses null context to string', () => {
    const result = cvGenerateContentSchema.safeParse({ section: 'summary', context: null })
    // null should be preprocessed but fail min(1) check
    expect(result.success).toBe(false)
  })
})

// ─── Job Schemas ─────────────────────────────────────────────────────────────

describe('jobSearchSchema', () => {
  it('accepts valid query', () => {
    expect(jobSearchSchema.safeParse({ query: 'frontend developer' }).success).toBe(true)
  })

  it('accepts with optional fields', () => {
    expect(jobSearchSchema.safeParse({
      query: 'developer',
      location: 'Jakarta',
      jobType: 'full-time',
    }).success).toBe(true)
  })

  it('rejects empty query', () => {
    expect(jobSearchSchema.safeParse({ query: '' }).success).toBe(false)
  })
})

describe('createJobApplicationSchema', () => {
  it('accepts minimal input', () => {
    expect(createJobApplicationSchema.safeParse({ title: 'Frontend Dev' }).success).toBe(true)
  })

  it('accepts all valid statuses', () => {
    for (const status of ['saved', 'applied', 'interview', 'offer', 'accepted', 'rejected']) {
      expect(createJobApplicationSchema.safeParse({ title: 'Dev', status }).success).toBe(true)
    }
  })

  it('rejects invalid status', () => {
    expect(createJobApplicationSchema.safeParse({ title: 'Dev', status: 'pending' }).success).toBe(false)
  })

  it('rejects empty title', () => {
    expect(createJobApplicationSchema.safeParse({ title: '' }).success).toBe(false)
  })
})

describe('saveJobSchema', () => {
  it('accepts minimal input', () => {
    expect(saveJobSchema.safeParse({ title: 'Developer' }).success).toBe(true)
  })

  it('rejects invalid applyUrl', () => {
    expect(saveJobSchema.safeParse({ title: 'Dev', applyUrl: 'not-a-url' }).success).toBe(false)
  })

  it('accepts valid applyUrl', () => {
    expect(saveJobSchema.safeParse({
      title: 'Dev',
      applyUrl: 'https://example.com/apply',
    }).success).toBe(true)
  })

  it('rejects matchScore > 100', () => {
    expect(saveJobSchema.safeParse({ title: 'Dev', matchScore: 101 }).success).toBe(false)
  })

  it('rejects matchScore < 0', () => {
    expect(saveJobSchema.safeParse({ title: 'Dev', matchScore: -1 }).success).toBe(false)
  })
})

// ─── Profile Schemas ─────────────────────────────────────────────────────────

describe('updateProfileSchema', () => {
  it('accepts empty object', () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(true)
  })

  it('accepts partial update', () => {
    expect(updateProfileSchema.safeParse({ fullName: 'John Doe' }).success).toBe(true)
  })

  it('rejects invalid avatarUrl', () => {
    expect(updateProfileSchema.safeParse({ avatarUrl: 'not-a-url' }).success).toBe(false)
  })

  it('accepts valid avatarUrl', () => {
    expect(updateProfileSchema.safeParse({
      avatarUrl: 'https://example.com/avatar.png',
    }).success).toBe(true)
  })
})

describe('onboardingSchema', () => {
  const validInput = {
    fullName: 'John Doe',
    experienceLevel: 'mid',
  }

  it('accepts minimal valid input', () => {
    expect(onboardingSchema.safeParse(validInput).success).toBe(true)
  })

  it('accepts full input', () => {
    expect(onboardingSchema.safeParse({
      ...validInput,
      education: 'Bachelor of CS',
      careerTargets: 'Senior Developer',
      skills: ['TypeScript', 'React'],
      desiredSkills: ['Rust', 'Go'],
      preferredLanguage: 'en',
    }).success).toBe(true)
  })

  it('rejects empty fullName', () => {
    expect(onboardingSchema.safeParse({ ...validInput, fullName: '' }).success).toBe(false)
  })

  it('rejects empty experienceLevel', () => {
    expect(onboardingSchema.safeParse({ fullName: 'John', experienceLevel: '' }).success).toBe(false)
  })

  it('rejects > 50 skills', () => {
    const skills = Array.from({ length: 51 }, (_, i) => `skill${i}`)
    expect(onboardingSchema.safeParse({ ...validInput, skills }).success).toBe(false)
  })
})

// ─── Auth Schemas ────────────────────────────────────────────────────────────

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({
      email: 'user@example.com',
      password: 'secure123',
    }).success).toBe(true)
  })

  it('rejects invalid email', () => {
    expect(loginSchema.safeParse({
      email: 'not-an-email',
      password: 'secure123',
    }).success).toBe(false)
  })

  it('rejects short password', () => {
    expect(loginSchema.safeParse({
      email: 'user@example.com',
      password: '12345',
    }).success).toBe(false)
  })
})

describe('registerSchema', () => {
  it('accepts valid input', () => {
    expect(registerSchema.safeParse({
      email: 'new@example.com',
      password: 'secure123',
      fullName: 'New User',
    }).success).toBe(true)
  })

  it('accepts without optional fullName', () => {
    expect(registerSchema.safeParse({
      email: 'new@example.com',
      password: 'secure123',
    }).success).toBe(true)
  })

  it('rejects invalid email', () => {
    expect(registerSchema.safeParse({
      email: 'bad',
      password: 'secure123',
    }).success).toBe(false)
  })
})

describe('forgotPasswordSchema', () => {
  it('accepts valid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'user@example.com' }).success).toBe(true)
  })

  it('rejects invalid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'invalid' }).success).toBe(false)
  })
})

describe('resetPasswordSchema', () => {
  it('accepts valid password', () => {
    expect(resetPasswordSchema.safeParse({ password: 'newpass123' }).success).toBe(true)
  })

  it('rejects short password', () => {
    expect(resetPasswordSchema.safeParse({ password: '12345' }).success).toBe(false)
  })
})

// ─── Pagination Schema ───────────────────────────────────────────────────────

describe('paginationSchema', () => {
  it('defaults page=1, limit=20 when empty', () => {
    const result = paginationSchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(1)
      expect(result.data.limit).toBe(20)
    }
  })

  it('accepts custom page and limit', () => {
    const result = paginationSchema.safeParse({ page: 3, limit: 50 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(3)
      expect(result.data.limit).toBe(50)
    }
  })

  it('rejects page < 1', () => {
    expect(paginationSchema.safeParse({ page: 0 }).success).toBe(false)
  })

  it('rejects limit > 100', () => {
    expect(paginationSchema.safeParse({ limit: 101 }).success).toBe(false)
  })

  it('handles null values with defaults', () => {
    const result = paginationSchema.safeParse({ page: null, limit: null })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(1)
      expect(result.data.limit).toBe(20)
    }
  })
})
