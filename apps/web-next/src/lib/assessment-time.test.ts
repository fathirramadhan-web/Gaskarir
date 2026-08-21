import { describe, it, expect } from 'vitest'
import {
  ASSESSMENT_SECTION_ORDER,
  ASSESSMENT_SECTION_LIMIT_SECONDS,
  getAssessmentLimitSeconds,
  getElapsedAssessmentSeconds,
  getAssessmentTiming,
  getAssessmentDurationForCompletion,
  getAssessmentQuestionSection,
} from './assessment-time'

// ─── Constants ────────────────────────────────────────────────────────────────

describe('ASSESSMENT_SECTION_ORDER', () => {
  it('contains exactly three sections in correct order', () => {
    expect(ASSESSMENT_SECTION_ORDER).toEqual([
      'working_principle',
      'cognitive_iq',
      'papi_kostick',
    ])
  })
})

describe('ASSESSMENT_SECTION_LIMIT_SECONDS', () => {
  it('has correct time limits for each section', () => {
    expect(ASSESSMENT_SECTION_LIMIT_SECONDS.working_principle).toBe(15 * 60)
    expect(ASSESSMENT_SECTION_LIMIT_SECONDS.cognitive_iq).toBe(12 * 60)
    expect(ASSESSMENT_SECTION_LIMIT_SECONDS.papi_kostick).toBe(25 * 60)
  })
})

// ─── getAssessmentLimitSeconds ────────────────────────────────────────────────

describe('getAssessmentLimitSeconds', () => {
  it('returns sum of all sections for unified session', () => {
    const result = getAssessmentLimitSeconds('unified')
    expect(result).toBe(15 * 60 + 12 * 60 + 25 * 60) // 3120 seconds
  })

  it('returns correct limit for working_principle', () => {
    expect(getAssessmentLimitSeconds('working_principle')).toBe(15 * 60)
  })

  it('returns correct limit for cognitive_iq', () => {
    expect(getAssessmentLimitSeconds('cognitive_iq')).toBe(12 * 60)
  })

  it('returns correct limit for papi_kostick', () => {
    expect(getAssessmentLimitSeconds('papi_kostick')).toBe(25 * 60)
  })

  it('returns 0 for unknown session type', () => {
    expect(getAssessmentLimitSeconds('unknown_type')).toBe(0)
  })

  it('returns 0 for null/undefined', () => {
    expect(getAssessmentLimitSeconds(null)).toBe(0)
    expect(getAssessmentLimitSeconds(undefined)).toBe(0)
  })
})

// ─── getElapsedAssessmentSeconds ─────────────────────────────────────────────

describe('getElapsedAssessmentSeconds', () => {
  it('returns 0 when startedAt is null', () => {
    expect(getElapsedAssessmentSeconds(null)).toBe(0)
  })

  it('returns 0 when startedAt is undefined', () => {
    expect(getElapsedAssessmentSeconds(undefined)).toBe(0)
  })

  it('returns 0 for invalid date string', () => {
    expect(getElapsedAssessmentSeconds('not-a-date')).toBe(0)
  })

  it('calculates elapsed seconds correctly', () => {
    const startedAt = '2026-07-03T10:00:00.000Z'
    const now = new Date('2026-07-03T10:05:30.000Z')
    expect(getElapsedAssessmentSeconds(startedAt, now)).toBe(330)
  })

  it('returns 0 when now is before startedAt', () => {
    const startedAt = '2026-07-03T10:10:00.000Z'
    const now = new Date('2026-07-03T10:05:00.000Z')
    expect(getElapsedAssessmentSeconds(startedAt, now)).toBe(0)
  })

  it('floors fractional seconds', () => {
    const startedAt = '2026-07-03T10:00:00.000Z'
    const now = new Date('2026-07-03T10:00:01.999Z')
    expect(getElapsedAssessmentSeconds(startedAt, now)).toBe(1)
  })
})

// ─── getAssessmentTiming ─────────────────────────────────────────────────────

describe('getAssessmentTiming', () => {
  const baseNow = new Date('2026-07-03T10:00:00.000Z')

  describe('non-unified sessions', () => {
    it('returns correct timing for working_principle within limit', () => {
      const startedAt = '2026-07-03T09:55:00.000Z' // 5 min ago
      const result = getAssessmentTiming({
        sessionType: 'working_principle',
        startedAt,
        now: baseNow,
      })

      expect(result.currentSection).toBe('working_principle')
      expect(result.elapsedSeconds).toBe(300)
      expect(result.expired).toBe(false)
      expect(result.totalLimitSeconds).toBe(15 * 60)
      expect(result.totalRemainingSeconds).toBe(15 * 60 - 300)
    })

    it('returns expired=true when time exceeds limit', () => {
      const startedAt = '2026-07-03T09:30:00.000Z' // 30 min ago
      const result = getAssessmentTiming({
        sessionType: 'working_principle',
        startedAt,
        now: baseNow,
      })

      expect(result.expired).toBe(true)
      expect(result.totalRemainingSeconds).toBe(0)
    })

    it('defaults section to working_principle when sessionType is null', () => {
      const result = getAssessmentTiming({
        sessionType: null,
        startedAt: null,
        now: baseNow,
      })

      expect(result.currentSection).toBe('working_principle')
      expect(result.elapsedSeconds).toBe(0)
    })
  })

  describe('unified sessions', () => {
    it('starts in working_principle section', () => {
      const startedAt = '2026-07-03T09:59:00.000Z' // 1 min ago
      const result = getAssessmentTiming({
        sessionType: 'unified',
        currentSection: 'working_principle',
        startedAt,
        now: baseNow,
      })

      expect(result.currentSection).toBe('working_principle')
      expect(result.expired).toBe(false)
      expect(result.sectionRemainingSeconds).toBe(15 * 60 - 60)
    })

    it('transitions to cognitive_iq after working_principle expires', () => {
      const startedAt = '2026-07-03T09:44:00.000Z' // 16 min ago
      const result = getAssessmentTiming({
        sessionType: 'unified',
        currentSection: 'working_principle',
        startedAt,
        now: baseNow,
      })

      expect(result.currentSection).toBe('cognitive_iq')
      expect(result.expired).toBe(false)
      expect(result.sectionElapsedSeconds).toBe(60) // 1 min into cognitive_iq
    })

    it('transitions to papi_kostick after cognitive_iq expires', () => {
      const elapsed = 15 * 60 + 12 * 60 + 1 // 27 min + 1 sec
      const startedAt = new Date(baseNow.getTime() - elapsed * 1000).toISOString()
      const result = getAssessmentTiming({
        sessionType: 'unified',
        currentSection: 'cognitive_iq',
        startedAt,
        now: baseNow,
      })

      expect(result.currentSection).toBe('papi_kostick')
      expect(result.expired).toBe(false)
    })

    it('returns expired=true when all sections exhausted', () => {
      const elapsed = 15 * 60 + 12 * 60 + 25 * 60 + 1 // exceeds all
      const startedAt = new Date(baseNow.getTime() - elapsed * 1000).toISOString()
      const result = getAssessmentTiming({
        sessionType: 'unified',
        startedAt,
        now: baseNow,
      })

      expect(result.expired).toBe(true)
      expect(result.totalRemainingSeconds).toBe(0)
      expect(result.sectionRemainingSeconds).toBe(0)
    })

    it('uses first section when currentSection is null', () => {
      const result = getAssessmentTiming({
        sessionType: 'unified',
        currentSection: null,
        startedAt: null,
        now: baseNow,
      })

      expect(result.currentSection).toBe('working_principle')
    })
  })
})

// ─── getAssessmentDurationForCompletion ──────────────────────────────────────

describe('getAssessmentDurationForCompletion', () => {
  const now = new Date('2026-07-03T10:00:00.000Z')

  it('returns elapsed time when under limit', () => {
    const startedAt = '2026-07-03T09:55:00.000Z' // 5 min ago
    expect(getAssessmentDurationForCompletion('working_principle', startedAt, now)).toBe(300)
  })

  it('caps at limit when elapsed exceeds it', () => {
    const startedAt = '2026-07-03T09:30:00.000Z' // 30 min ago
    expect(getAssessmentDurationForCompletion('working_principle', startedAt, now)).toBe(15 * 60)
  })

  it('returns 0 when startedAt is null', () => {
    expect(getAssessmentDurationForCompletion('working_principle', null, now)).toBe(0)
  })

  it('returns raw elapsed when session type has no limit', () => {
    const startedAt = '2026-07-03T09:50:00.000Z' // 10 min ago
    expect(getAssessmentDurationForCompletion('unknown', startedAt, now)).toBe(600)
  })
})

// ─── getAssessmentQuestionSection ────────────────────────────────────────────

describe('getAssessmentQuestionSection', () => {
  it('returns question category for unified session', () => {
    const question = { category: 'cognitive_iq' }
    expect(getAssessmentQuestionSection(question, 'unified')).toBe('cognitive_iq')
  })

  it('falls back to working_principle for unified when category is null', () => {
    expect(getAssessmentQuestionSection({ category: null }, 'unified')).toBe('working_principle')
  })

  it('returns sessionType for non-unified sessions', () => {
    const question = { category: 'cognitive_iq' }
    expect(getAssessmentQuestionSection(question, 'papi_kostick')).toBe('papi_kostick')
  })

  it('falls back through chain when all null', () => {
    expect(getAssessmentQuestionSection(null, null)).toBe('working_principle')
  })

  it('falls back to question category when sessionType is null', () => {
    expect(getAssessmentQuestionSection({ category: 'cognitive_iq' }, null)).toBe('cognitive_iq')
  })
})
