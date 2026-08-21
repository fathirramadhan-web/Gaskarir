import { describe, it, expect } from 'vitest'

// Set mock env vars before importing the service (which creates a client at module level)
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'

const { AssessmentService } = await import('../assessment.service')

describe('AssessmentService', () => {
  describe('calculateIQ', () => {
    it('returns genius IQ for 97.5%+ correct', () => {
      const result = AssessmentService.calculateIQ(39, 40)
      expect(result.iq).toBe(145)
      expect(result.category).toBe('Genius')
    })

    it('returns Genius for 95% correct (iq=140 falls in Genius range)', () => {
      const result = AssessmentService.calculateIQ(38, 40)
      expect(result.iq).toBe(140)
      expect(result.category).toBe('Genius')
    })

    it('returns Average for ~50% correct', () => {
      const result = AssessmentService.calculateIQ(19, 40)
      expect(result.iq).toBe(100)
      expect(result.category).toBe('Average')
    })

    it('returns Low for ~10% correct', () => {
      const result = AssessmentService.calculateIQ(4, 40)
      expect(result.iq).toBe(75)
      expect(result.category).toBe('Low')
    })

    it('returns Low for 0% correct (iq=70 falls in Low range)', () => {
      const result = AssessmentService.calculateIQ(0, 40)
      expect(result.iq).toBe(70)
      expect(result.category).toBe('Low')
    })

    it('handles perfect score', () => {
      const result = AssessmentService.calculateIQ(40, 40)
      expect(result.iq).toBe(145)
    })
  })

  describe('calculatePAPI', () => {
    it('counts category selections correctly', () => {
      const answers = [
        { papi_category_a: 'N', papi_category_b: 'G', selected_pair: 'a' as const },
        { papi_category_a: 'N', papi_category_b: 'L', selected_pair: 'a' as const },
        { papi_category_a: 'G', papi_category_b: 'N', selected_pair: 'b' as const },
      ]
      const scores = AssessmentService.calculatePAPI(answers)
      // Q1: 'a' → N; Q2: 'a' → N; Q3: 'b' → N
      expect(scores['N']).toBe(3)
      // G is never selected (Q1 picked N over G, Q3's pairA=G but 'b' was chosen)
      expect(scores['G']).toBe(0)
      expect(scores['L']).toBe(0)
    })

    it('initializes all 20 categories to 0', () => {
      const scores = AssessmentService.calculatePAPI([])
      const categories = ['N', 'G', 'A', 'L', 'P', 'I', 'T', 'V', 'X', 'S', 'B', 'O', 'R', 'D', 'C', 'Z', 'E', 'K', 'F', 'W']
      for (const cat of categories) {
        expect(scores[cat]).toBe(0)
      }
    })

    it('handles empty answers', () => {
      const scores = AssessmentService.calculatePAPI([])
      expect(Object.values(scores).every(v => v === 0)).toBe(true)
    })
  })
})
