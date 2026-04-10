/**
 * Latview Application Constants
 */

export const APP_NAME = 'LATVIEW'
export const APP_TAGLINE = 'AI Interview — Semua Bidang'

/**
 * Industries available for interview setup
 */
export const INDUSTRY_OPTIONS = [
  { value: 'technology', label: 'Teknologi', emoji: '💻' },
  { value: 'finance', label: 'Keuangan', emoji: '💰' },
  { value: 'healthcare', label: 'Kesehatan', emoji: '🏥' },
  { value: 'education', label: 'Pendidikan', emoji: '📚' },
  { value: 'creative', label: 'Kreatif', emoji: '🎨' },
  { value: 'legal', label: 'Hukum', emoji: '⚖️' },
  { value: 'engineering', label: 'Teknik', emoji: '🔧' },
  { value: 'marketing', label: 'Pemasaran', emoji: '📣' },
  { value: 'hospitality', label: 'Perhotelan', emoji: '🏨' },
  { value: 'government', label: 'Pemerintahan', emoji: '🏛️' },
  { value: 'other', label: 'Lainnya', emoji: '📋' },
] as const

/**
 * Seniority levels for interview setup
 */
export const SENIORITY_OPTIONS = [
  { value: 'intern', label: 'Intern / Magang' },
  { value: 'junior', label: 'Junior / Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead / Principal' },
  { value: 'manager', label: 'Manager' },
  { value: 'director', label: 'Director / VP' },
] as const

/**
 * Interview type options
 */
export const INTERVIEW_TYPE_OPTIONS = [
  {
    value: 'behavioral',
    label: 'Behavioral',
    description: 'Fokus pada pengalaman dan soft skills',
  },
  {
    value: 'technical',
    label: 'Technical',
    description: 'Fokus pada kemampuan teknis',
  },
  {
    value: 'mixed',
    label: 'Mixed',
    description: 'Kombinasi behavioral dan technical',
  },
] as const

/**
 * Score color mappings for the UI
 */
export function getScoreColor(score: number): string {
  if (score >= 80) return 'var(--color-success)'
  if (score >= 60) return 'var(--color-warning)'
  return 'var(--color-error)'
}

/**
 * Score label mappings
 */
export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Sangat Baik'
  if (score >= 75) return 'Baik'
  if (score >= 60) return 'Cukup'
  if (score >= 40) return 'Perlu Peningkatan'
  return 'Kurang'
}
