import { describe, it, expect, vi, beforeEach } from 'vitest'

// Chainable Supabase mock
const mockSingle: any = vi.fn()
const mockEq: any = vi.fn(() => ({ select: mockSelect, order: mockOrder, single: mockSingle, delete: mockDelete }))
const mockOrder: any = vi.fn(() => ({ data: [], error: null, range: mockRange }))
const mockRange: any = vi.fn(() => ({ data: [], error: null, count: 0 }))
const mockSelect: any = vi.fn(() => ({ eq: mockEq, order: mockOrder, single: mockSingle }))
const mockInsert: any = vi.fn(() => ({ select: mockSelect }))
const mockUpdate: any = vi.fn(() => ({ eq: mockEq }))
const mockIn: any = vi.fn(() => ({ eq: mockEq }))
const mockDelete: any = vi.fn(() => ({ eq: mockEq, in: mockIn }))
const mockFrom: any = vi.fn(() => ({
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
  delete: mockDelete,
}))

const mockSupabase = { from: mockFrom, auth: { getUser: vi.fn() } }

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => mockSupabase,
}))

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => mockSupabase,
}))

describe('InterviewService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getInterview', () => {
    it('should return interview when found', async () => {
      const mockInterview = {
        id: 'test-id',
        user_id: 'user-123',
        job_title: 'Frontend Developer',
        company_name: 'Test Corp',
        industry: 'Technology',
        status: 'setup',
        question_count: 10,
        current_question: 0,
      }

      mockSingle.mockResolvedValue({ data: mockInterview, error: null })

      const { InterviewService } = await import('@/services/interview.service')
      const result = await InterviewService.getInterview('test-id')

      expect(result).toEqual(mockInterview)
      expect(mockFrom).toHaveBeenCalledWith('interviews')
    })

    it('should throw when interview not found', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Not found', code: 'PGRST116' } })

      const { InterviewService } = await import('@/services/interview.service')

      await expect(InterviewService.getInterview('nonexistent')).rejects.toThrow()
    })
  })

  describe('listInterviews', () => {
    it('should return paginated interviews', async () => {
      const mockInterviews = [
        { id: '1', job_title: 'Developer', status: 'completed' },
        { id: '2', job_title: 'Designer', status: 'setup' },
      ]

      mockRange.mockResolvedValue({ data: mockInterviews, error: null, count: 2 })

      const { InterviewService } = await import('@/services/interview.service')
      const result = await InterviewService.listInterviews('user-123', 1, 10)

      expect(result.data).toEqual(mockInterviews)
      expect(result.total).toBe(2)
    })

    it('should handle empty results', async () => {
      mockRange.mockResolvedValue({ data: [], error: null, count: 0 })

      const { InterviewService } = await import('@/services/interview.service')
      const result = await InterviewService.listInterviews('user-123')

      expect(result.data).toEqual([])
      expect(result.total).toBe(0)
    })
  })

  describe('createInterview', () => {
    it('should create a new interview', async () => {
      const newInterview = {
        user_id: 'user-123',
        job_title: 'Backend Developer',
        industry: 'Technology',
        interview_type: 'technical',
        question_count: 10,
      }

      mockSingle.mockResolvedValue({
        data: { id: 'new-id', ...newInterview, status: 'setup', current_question: 0 },
        error: null,
      })

      const { InterviewService } = await import('@/services/interview.service')
      const result = await InterviewService.createInterview('user-123', newInterview as never)

      expect(result).toHaveProperty('id')
      expect(result.job_title).toBe('Backend Developer')
    })
  })

  describe('updateInterview', () => {
    it('should update interview status', async () => {
      const updatedInterview = {
        id: 'test-id',
        status: 'in_progress',
        started_at: new Date().toISOString(),
      }

      mockSingle.mockResolvedValue({ data: updatedInterview, error: null })

      const { InterviewService } = await import('@/services/interview.service')
      const result = await InterviewService.updateInterview('test-id', { status: 'in_progress' })

      expect(result.status).toBe('in_progress')
    })
  })

  describe('deleteInterview', () => {
    it('should delete interview and related data', async () => {
      // In deleteInterview every .eq()/.in() is a terminal await.
      // results lookup uses .select().eq(); child deletes use .delete().eq()/.in().
      mockEq.mockImplementation(() => Promise.resolve({ data: [], error: null }))
      mockIn.mockImplementation(() => Promise.resolve({ error: null }))

      const { InterviewService } = await import('@/services/interview.service')
      await expect(InterviewService.deleteInterview('test-id')).resolves.not.toThrow()
    })
  })
})
