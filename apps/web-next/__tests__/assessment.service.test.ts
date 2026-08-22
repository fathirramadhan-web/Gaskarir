import { describe, it, expect, vi, beforeEach } from 'vitest'

// Chainable Supabase mock for raw client (assessment uses @supabase/supabase-js)
const mockSingle: any = vi.fn()
const mockRange: any = vi.fn(() => ({ data: [], error: null, count: 0 }))
const mockOrder: any = vi.fn(() => ({ single: mockSingle, range: mockRange }))
const mockEq: any = vi.fn(() => ({ select: mockSelect, order: mockOrder, range: mockRange, single: mockSingle }))
const mockSelect: any = vi.fn(() => ({ eq: mockEq, order: mockOrder, single: mockSingle }))
const mockInsert: any = vi.fn(() => ({ select: mockSelect }))
const mockUpdate: any = vi.fn(() => ({ eq: mockEq }))
const mockFrom: any = vi.fn(() => ({
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: mockFrom,
  }),
}))

describe('AssessmentService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('listByUser', () => {
    it('should return paginated assessments', async () => {
      const mockAssessments = [
        { id: '1', session_type: 'unified', status: 'completed', percentage: 85 },
        { id: '2', session_type: 'cognitive_iq', status: 'in_progress' },
      ]

      mockRange.mockResolvedValue({ data: mockAssessments, error: null, count: 2 })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.listByUser('user-123', 1, 10)

      expect(result.data).toHaveLength(2)
      expect(result.total).toBe(2)
    })

    it('should handle empty results', async () => {
      mockRange.mockResolvedValue({ data: [], error: null, count: 0 })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.listByUser('user-123')

      expect(result.data).toEqual([])
      expect(result.total).toBe(0)
    })

    it('should throw on database error', async () => {
      mockRange.mockResolvedValue({ data: null, error: { message: 'DB error' }, count: null })

      const { AssessmentService } = await import('@/services/assessment.service')

      await expect(AssessmentService.listByUser('user-123')).rejects.toThrow()
    })
  })

  describe('getById', () => {
    it('should return assessment with questions and answers', async () => {
      const mockAssessment = {
        id: 'assessment-123',
        user_id: 'user-123',
        session_type: 'unified',
        status: 'completed',
      }

      const mockQuestions = [
        { id: 'q1', question_text: 'Test question', question_order: 1 },
      ]

      const mockAnswers = [
        { id: 'a1', question_id: 'q1', user_answer: 'Test answer', score: 85 },
      ]

      // First call for assessment → .eq().single()
      mockSingle.mockResolvedValueOnce({ data: mockAssessment, error: null })
      // Second call for questions → .eq().order()
      mockOrder.mockResolvedValueOnce({ data: mockQuestions, error: null })
      // The three .eq() calls (assessment, questions, answers) must return
      // chainable objects for the first two, and the resolved answer payload for the last.
      const chainable = { select: mockSelect, order: mockOrder, range: mockRange, single: mockSingle }
      mockEq.mockReturnValueOnce(chainable)
      mockEq.mockReturnValueOnce(chainable)
      mockEq.mockResolvedValueOnce({ data: mockAnswers, error: null })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.getById('assessment-123')

      expect(result.id).toBe('assessment-123')
      expect(result.questions).toHaveLength(1)
      expect(result.answers).toHaveLength(1)
    })
  })

  describe('create', () => {
    it('should create a new assessment (positional args)', async () => {
      const mockNew = {
        id: 'new-assessment',
        user_id: 'user-123',
        session_type: 'unified',
        status: 'in_progress',
      }

      mockSingle.mockResolvedValue({ data: mockNew, error: null })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.create('user-123', 'unified', 'id')

      expect(result).toHaveProperty('id')
      expect(result.session_type).toBe('unified')
    })
  })

  describe('submitAnswer', () => {
    it('should submit an answer (positional args)', async () => {
      const mockAnswer = {
        id: 'answer-123',
        assessment_id: 'assessment-123',
        question_id: 'question-123',
        user_answer: 'My answer',
        score: 85,
      }

      mockSingle.mockResolvedValue({ data: mockAnswer, error: null })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.submitAnswer('assessment-123', 'question-123', {
        userAnswer: 'My answer',
        score: 85,
      })

      expect(result.score).toBe(85)
    })
  })

  describe('complete', () => {
    it('should mark assessment as completed', async () => {
      const mockCompleted = {
        id: 'assessment-123',
        status: 'completed',
        completed_at: new Date().toISOString(),
        total_score: 850,
        percentage: 85,
      }

      mockSingle.mockResolvedValue({ data: mockCompleted, error: null })

      const { AssessmentService } = await import('@/services/assessment.service')
      const result = await AssessmentService.complete('assessment-123', {
        totalScore: 850,
        percentage: 85,
        durationSeconds: 120,
      })

      expect(result.status).toBe('completed')
      expect(result.percentage).toBe(85)
    })
  })
})
