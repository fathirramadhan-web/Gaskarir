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
  interviewStyle?: 'santai' | 'profesional' | 'teknis'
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
  interviewStyle?: 'santai' | 'profesional' | 'teknis'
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
  desiredSkills?: string[]
  onboardingCompleted?: boolean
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
  interviewStyle?: 'santai' | 'profesional' | 'teknis'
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

// ─── Assessment Types ────────────────────────────────────────────────────────

export const ASSESSMENT_SESSION_TYPES = [
  'working_principle',
  'cognitive_iq',
  'papi_kostick',
  'unified',
] as const
export type AssessmentSessionType = (typeof ASSESSMENT_SESSION_TYPES)[number]

export const ASSESSMENT_STATUSES = ['in_progress', 'completed'] as const
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number]

export interface CreateAssessmentDTO {
  sessionType: AssessmentSessionType
  language: 'id' | 'en'
  companyName?: string
}

export interface SubmitAssessmentAnswerDTO {
  questionId: string
  userAnswer?: string
  selectedPair?: 'a' | 'b'
  durationSeconds?: number
}

// Working Principle question — scored 0-100
export interface WorkingPrincipleQuestion {
  text: string
  idealAnswer: string
  explanation: string
}

// Cognitive IQ question — multiple choice
export interface CognitiveIQQuestion {
  text: string
  category: 'verbal' | 'numerical' | 'logical' | 'spatial'
  options: { label: string; value: string }[]
  correctAnswer: string
  explanation: string
}

// PAPI Kostick question — forced choice pair
export interface PAPIKostickQuestion {
  pairA: string
  pairB: string
  categoryA: string
  categoryB: string
}

// IQ categories
export const IQ_CATEGORIES = [
  { min: 0, max: 69, label: 'Intellectually Deficient', labelId: 'Defisiensi Intelektual', color: '#DC2626' },
  { min: 70, max: 79, label: 'Low', labelId: 'Rendah', color: '#F97316' },
  { min: 80, max: 89, label: 'Below Average', labelId: 'Di Bawah Rata-rata', color: '#EAB308' },
  { min: 90, max: 109, label: 'Average', labelId: 'Rata-rata', color: '#22C55E' },
  { min: 110, max: 119, label: 'Above Average', labelId: 'Di Atas Rata-rata', color: '#3B82F6' },
  { min: 120, max: 127, label: 'Superior', labelId: 'Superior', color: '#8B5CF6' },
  { min: 128, max: 139, label: 'Very Superior', labelId: 'Sangat Superior', color: '#A855F7' },
  { min: 140, max: 200, label: 'Genius', labelId: 'Jenius', color: '#EC4899' },
] as const

// PAPI Kostick 20 categories
export const PAPI_CATEGORIES = {
  N: { name: 'Need to Finish Task', nameId: 'Kebutuhan Menyelesaikan Tugas', dimension: 'work_direction' },
  G: { name: 'Hard Working Role', nameId: 'Peran Kerja Keras', dimension: 'work_direction' },
  A: { name: 'Need to Achieve', nameId: 'Kebutuhan Berprestasi', dimension: 'work_direction' },
  L: { name: 'Leadership Role', nameId: 'Peran Kepemimpinan', dimension: 'leadership' },
  P: { name: 'Need to Control Others', nameId: 'Kebutuhan Mengatur Orang Lain', dimension: 'leadership' },
  I: { name: 'Ease in Decision Making', nameId: 'Peran Membuat Keputusan', dimension: 'leadership' },
  T: { name: 'Pace/Tempo', nameId: 'Peran Sibuk', dimension: 'activity' },
  V: { name: 'Vigorous Type', nameId: 'Peran Penuh Semangat', dimension: 'activity' },
  X: { name: 'Need to be Noticed', nameId: 'Kebutuhan Diperhatikan', dimension: 'social' },
  S: { name: 'Social Extension', nameId: 'Peran Hubungan Sosial', dimension: 'social' },
  B: { name: 'Need to Belong', nameId: 'Kebutuhan Diterima Kelompok', dimension: 'social' },
  O: { name: 'Need for Closeness', nameId: 'Kebutuhan Kedekatan', dimension: 'social' },
  R: { name: 'Theoretical Type', nameId: 'Peran Berpikir Teoritis', dimension: 'work_style' },
  D: { name: 'Interest in Detail', nameId: 'Peran Detail', dimension: 'work_style' },
  C: { name: 'Organized Type', nameId: 'Peran Mengatur', dimension: 'work_style' },
  Z: { name: 'Need for Change', nameId: 'Kebutuhan Perubahan', dimension: 'temperament' },
  E: { name: 'Emotional Restraint', nameId: 'Peran Pengendalian Emosi', dimension: 'temperament' },
  K: { name: 'Need to be Forceful', nameId: 'Kebutuhan Agresivitas', dimension: 'temperament' },
  F: { name: 'Need to Support Authority', nameId: 'Kebutuhan Membantu Atasan', dimension: 'followership' },
  W: { name: 'Need for Rules & Supervision', nameId: 'Kebutuhan Aturan & Pengawasan', dimension: 'followership' },
} as const

export type PAPICategory = keyof typeof PAPI_CATEGORIES

export const PAPI_DIMENSIONS = {
  work_direction: { name: 'Work Direction', nameId: 'Arah Kerja', categories: ['N', 'G', 'A'] },
  leadership: { name: 'Leadership', nameId: 'Kepemimpinan', categories: ['L', 'P', 'I'] },
  activity: { name: 'Activity', nameId: 'Aktivitas', categories: ['T', 'V'] },
  social: { name: 'Social Nature', nameId: 'Hubungan Sosial', categories: ['X', 'S', 'B', 'O'] },
  work_style: { name: 'Work Style', nameId: 'Gaya Kerja', categories: ['R', 'D', 'C'] },
  temperament: { name: 'Temperament', nameId: 'Temperamen', categories: ['Z', 'E', 'K'] },
  followership: { name: 'Followership', nameId: 'Followership', categories: ['F', 'W'] },
} as const

export type PAPIDimension = keyof typeof PAPI_DIMENSIONS

// ─── CV Builder Types ────────────────────────────────────────────────────────

export const CV_TEMPLATES = ['professional', 'modern', 'minimalist'] as const
export type CVTemplate = (typeof CV_TEMPLATES)[number]

export interface CVPersonalInfo {
  fullName: string
  email: string
  phone: string
  location: string
  linkedin?: string
  website?: string
  photoUrl?: string
}

export interface CVExperience {
  id: string
  title: string
  company: string
  location?: string
  startDate: string
  endDate?: string
  current: boolean
  description: string
  highlights: string[]
}

export interface CVEducation {
  id: string
  degree: string
  institution: string
  location?: string
  startDate: string
  endDate?: string
  gpa?: string
  description?: string
}

export interface CVProject {
  id: string
  name: string
  description: string
  url?: string
  technologies: string[]
}

export interface CVCertification {
  id: string
  name: string
  issuer: string
  date: string
  url?: string
}

export interface CVBuildData {
  title: string
  template: CVTemplate
  personalInfo: CVPersonalInfo
  summary: string
  experience: CVExperience[]
  education: CVEducation[]
  skills: string[]
  projects: CVProject[]
  certifications: CVCertification[]
  custom_sections?: Record<string, unknown>
}

export interface CVAnalysisResult {
  atsScore: number
  keywordScore: number
  formatScore: number
  sectionFeedback: Array<{
    section: string
    score: number
    feedback: string
    suggestions: string[]
  }>
  suggestions: string[]
  matchedKeywords: string[]
  missingKeywords: string[]
}

// ─── Job Finder & Tracker Types ──────────────────────────────────────────────

export const JOB_APPLICATION_STATUSES = [
  'saved',
  'applied',
  'interview',
  'offer',
  'accepted',
  'rejected',
] as const
export type JobApplicationStatus = (typeof JOB_APPLICATION_STATUSES)[number]

export interface JobSearchParams {
  query: string
  location?: string
  jobType?: string
  cvText?: string
}

export interface JobMatchBreakdown {
  skillsMatch: number
  experienceMatch: number
  educationMatch: number
  overallMatch: number
  matchedSkills: string[]
  missingSkills: string[]
}

export interface CreateJobApplicationDTO {
  jobListingId?: string
  title: string
  company?: string
  status?: JobApplicationStatus
  notes?: string
  appliedAt?: string
  nextAction?: string
  deadline?: string
}

export interface UpdateJobApplicationDTO {
  status?: JobApplicationStatus
  notes?: string
  nextAction?: string
  deadline?: string
  appliedAt?: string
}
