// Re-export database types
export type { Database, Json } from './database'

// ─── DTOs (Data Transfer Objects) ────────────────────────────────────────────

export interface CreateInterviewDTO {
  jobTitle: string
  companyName?: string
  industry: string
  seniorityLevel?: string
  jobDescription?: string
  interviewType?: 'behavioral' | 'technical' | 'mixed'
  questionCount?: number
  resumeId?: string
  language?: 'id' | 'en'
}

export interface UpdateInterviewDTO {
  status?: 'setup' | 'in_progress' | 'completed' | 'cancelled'
  jobTitle?: string
  companyName?: string
  industry?: string
  jobDescription?: string
  interviewType?: 'behavioral' | 'technical' | 'mixed'
  questionCount?: number
  currentQuestion?: number
  durationSeconds?: number
  startedAt?: string
  completedAt?: string
}

export interface UpdateProfileDTO {
  fullName?: string
  avatarUrl?: string
  preferredLanguage?: string
  experienceLevel?: string
  education?: string
  careerTargets?: string
  skills?: string[]
}

export interface SubmitAnswerDTO {
  questionId: string
  transcript: string
  audioUrl?: string
  durationSeconds?: number
  fillerWordCount?: number
  wordsPerMinute?: number
}

export interface GenerateQuestionsDTO {
  jobTitle: string
  industry: string
  jobDescription?: string
  interviewType: string
  questionCount: number
  resumeText?: string
  language?: string
}

// ─── API Response Types ──────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface UserStats {
  totalSessions: number
  averageScore: number
  currentStreak: number
  progressPercentage: number
  recentScores: number[]
}

// ─── Enums / Constants ───────────────────────────────────────────────────────

export const INDUSTRIES = [
  'technology',
  'finance',
  'healthcare',
  'education',
  'creative',
  'legal',
  'engineering',
  'marketing',
  'hospitality',
  'government',
  'other',
] as const

export type Industry = (typeof INDUSTRIES)[number]

export const SENIORITY_LEVELS = [
  'intern',
  'junior',
  'mid',
  'senior',
  'lead',
  'manager',
  'director',
] as const

export type SeniorityLevel = (typeof SENIORITY_LEVELS)[number]

export const INTERVIEW_TYPES = ['behavioral', 'technical', 'mixed'] as const
export type InterviewType = (typeof INTERVIEW_TYPES)[number]

export const INTERVIEW_STATUSES = [
  'setup',
  'in_progress',
  'completed',
  'cancelled',
] as const
export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number]
