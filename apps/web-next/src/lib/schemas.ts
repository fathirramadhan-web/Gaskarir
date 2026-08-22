import { z } from 'zod'

// ─── Interview Schemas ───────────────────────────────────────────────────────

export const createInterviewSchema = z.object({
  jobTitle: z.string().min(1).max(200),
  companyName: z.string().max(200).optional(),
  industry: z.string().min(1).max(100),
  seniorityLevel: z.string().max(50).optional(),
  jobDescription: z.string().max(10000).optional(),
  interviewType: z.enum(['behavioral', 'technical', 'mixed']).optional(),
  questionCount: z.number().int().min(1).max(50).optional(),
  resumeId: z.string().uuid().optional(),
  language: z.enum(['id', 'en']).optional(),
})

export const updateInterviewSchema = z.object({
  status: z.enum(['setup', 'in_progress', 'completed', 'cancelled']).optional(),
  jobTitle: z.string().min(1).max(200).optional(),
  companyName: z.string().max(200).optional(),
  industry: z.string().min(1).max(100).optional(),
  jobDescription: z.string().max(10000).optional(),
  interviewType: z.enum(['behavioral', 'technical', 'mixed']).optional(),
  questionCount: z.number().int().min(1).max(50).optional(),
  currentQuestion: z.number().int().min(0).optional(),
  durationSeconds: z.number().min(0).max(36000).optional(),
  startedAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
})

export const feedbackSchema = z.object({
  questionText: z.string().min(1).max(5000),
  questionType: z.string().min(1).max(50),
  transcript: z.string().min(1).max(10000),
  durationSeconds: z.number().min(0).max(3600).optional(),
  isLastQuestion: z.boolean().optional(),
  currentQuestionIndex: z.number().int().min(0).optional(),
})

export const qnaSchema = z.object({
  questionOrStatement: z.string().min(1).max(5000),
})

export const exampleSchema = z.object({
  questionText: z.string().min(1).max(5000),
  questionType: z.string().min(1).max(50),
})

export const acknowledgeSchema = z.object({
  interviewerName: z.string().max(100).optional(),
})

// ─── Assessment Schemas ──────────────────────────────────────────────────────

export const createAssessmentSchema = z.object({
  sessionType: z.enum(['working_principle', 'cognitive_iq', 'papi_kostick', 'unified']),
  language: z.enum(['id', 'en']).optional(),
  companyName: z.string().max(200).optional(),
})

export const submitAssessmentAnswerSchema = z.object({
  questionId: z.string().uuid(),
  userAnswer: z.string().max(5000).optional(),
  selectedPair: z.enum(['a', 'b']).optional(),
  durationSeconds: z.number().min(0).max(3600).optional(),
})

export const updateAssessmentSectionSchema = z.object({
  currentSection: z.enum(['working_principle', 'cognitive_iq', 'papi_kostick']),
})

// ─── CV Schemas ──────────────────────────────────────────────────────────────

export const cvTailorSchema = z.object({
  cvData: z.record(z.string(), z.unknown()),
  jobDescription: z.string().min(1).max(10000),
})

export const cvTranslateSchema = z.object({
  text: z.string().min(1).max(50000),
  targetLang: z.enum(['id', 'en']).optional(),
})

export const cvGenerateContentSchema = z.object({
  section: z.enum([
    'summary',
    'experience',
    'skills',
    'projects',
    'education_description',
    'experience_description',
    'organization_description',
    'achievement_description',
    'course_description',
  ]),
  context: z.preprocess(
    (value) => {
      if (value === null || value === undefined || typeof value === 'string') return value
      return JSON.stringify(value)
    },
    z.string().min(1).max(10000)
  ),
  language: z.enum(['id', 'en']).optional(),
})

// ─── Job Schemas ─────────────────────────────────────────────────────────────

export const jobSearchSchema = z.object({
  query: z.string().min(1).max(200),
  location: z.string().max(200).optional(),
  jobType: z.string().max(50).optional(),
})

export const createJobApplicationSchema = z.object({
  jobListingId: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  company: z.string().max(200).optional(),
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'accepted', 'rejected']).optional(),
  notes: z.string().max(5000).optional(),
  appliedAt: z.string().optional(),
  nextAction: z.string().max(500).optional(),
  deadline: z.string().optional(),
})

export const updateJobApplicationSchema = z.object({
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'accepted', 'rejected']).optional(),
  notes: z.string().max(5000).optional(),
  nextAction: z.string().max(500).optional(),
  deadline: z.string().optional(),
  appliedAt: z.string().optional(),
  interviewSessionId: z.string().uuid().nullable().optional(),
})

export const saveJobSchema = z.object({
  externalId: z.string().max(200).optional(),
  title: z.string().min(1).max(200),
  company: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  jobType: z.string().max(50).optional(),
  description: z.string().max(10000).optional(),
  requirements: z.array(z.string().max(500)).max(50).optional(),
  salaryRange: z.string().max(100).optional(),
  applyUrl: z.string().url().max(500).optional(),
  source: z.string().max(100).optional(),
  matchScore: z.number().min(0).max(100).optional(),
  matchBreakdown: z.record(z.string(), z.unknown()).optional(),
  createApplication: z.boolean().optional(),
})

// ─── Profile Schemas ─────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  fullName: z.string().max(200).optional(),
  avatarUrl: z.string().url().max(500).optional(),
  preferredLanguage: z.string().max(10).optional(),
  experienceLevel: z.string().max(50).optional(),
  education: z.string().max(500).optional(),
  careerTargets: z.string().max(1000).optional(),
  skills: z.array(z.string().max(100)).max(50).optional(),
  desiredSkills: z.array(z.string().max(100)).max(50).optional(),
  onboardingCompleted: z.boolean().optional(),
})

export const onboardingSchema = z.object({
  fullName: z.string().min(1).max(200),
  experienceLevel: z.string().min(1).max(50),
  education: z.string().max(500).optional(),
  careerTargets: z.string().max(1000).optional(),
  skills: z.array(z.string().max(100)).max(50).optional(),
  desiredSkills: z.array(z.string().max(100)).max(50).optional(),
  preferredLanguage: z.enum(['id', 'en']).optional(),
})

// ─── Auth Schemas ────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(6).max(128),
})

export const registerSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(6).max(128),
  fullName: z.string().min(1).max(200).optional(),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email().max(320),
})

export const resetPasswordSchema = z.object({
  password: z.string().min(6).max(128),
})

// ─── Pagination Schema ───────────────────────────────────────────────────────

export const paginationSchema = z.object({
  page: z.preprocess(v => v == null ? undefined : v, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(v => v == null ? undefined : v, z.coerce.number().int().min(1).max(100).default(20)),
})

// ─── Type exports ────────────────────────────────────────────────────────────

export type CreateInterviewInput = z.infer<typeof createInterviewSchema>
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>
export type FeedbackInput = z.infer<typeof feedbackSchema>
export type QnaInput = z.infer<typeof qnaSchema>
export type ExampleInput = z.infer<typeof exampleSchema>
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type OnboardingInput = z.infer<typeof onboardingSchema>
export type PaginationInput = z.infer<typeof paginationSchema>
