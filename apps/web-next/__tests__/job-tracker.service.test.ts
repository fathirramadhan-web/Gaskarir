import { describe, it, expect, vi, beforeEach } from 'vitest'

// Chainable Supabase mock for raw client (job-tracker uses @supabase/supabase-js)
const mockSingle: any = vi.fn()
const mockEq: any = vi.fn(() => ({ select: mockSelect, order: mockOrder, single: mockSingle }))
const mockSelect: any = vi.fn(() => ({ eq: mockEq, order: mockOrder, single: mockSingle }))
const mockOrder: any = vi.fn(() => ({ data: [], error: null }))
const mockInsert: any = vi.fn(() => ({ select: mockSelect }))
const mockUpdate: any = vi.fn(() => ({ eq: mockEq }))
const mockDelete: any = vi.fn(() => ({ eq: mockEq }))
const mockFrom: any = vi.fn(() => ({
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
  delete: mockDelete,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: mockFrom,
  }),
}))

// Mock child_process for job search
vi.mock('child_process', () => ({
  spawn: vi.fn(() => ({
    stdout: { on: vi.fn() },
    stderr: { on: vi.fn() },
    on: vi.fn((event, cb) => {
      if (event === 'close') cb(0)
    }),
  })),
}))

describe('JobTrackerService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('listApplications', () => {
    it('should return applications array', async () => {
      const mockApps = [
        { id: '1', title: 'Frontend Dev', company: 'Tokopedia', status: 'applied' },
        { id: '2', title: 'Backend Dev', company: 'Shopee', status: 'interview' },
      ]

      mockOrder.mockResolvedValue({ data: mockApps, error: null })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      const result = await JobTrackerService.listApplications('user-123')

      expect(Array.isArray(result)).toBe(true)
      expect(result).toHaveLength(2)
    })
  })

  describe('getApplication', () => {
    it('should return a single application', async () => {
      const mockApp = {
        id: 'app-123',
        user_id: 'user-123',
        title: 'Frontend Developer',
        company: 'Tokopedia',
        status: 'applied',
      }

      mockSingle.mockResolvedValue({ data: mockApp, error: null })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      const result = await JobTrackerService.getApplication('app-123')

      expect(result.id).toBe('app-123')
      expect(result.title).toBe('Frontend Developer')
    })

    it('should throw when not found', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Not found' } })

      const { JobTrackerService } = await import('@/services/job-tracker.service')

      await expect(JobTrackerService.getApplication('nonexistent')).rejects.toThrow()
    })
  })

  describe('createApplication', () => {
    it('should create a new application', async () => {
      const mockNew = {
        id: 'new-app',
        user_id: 'user-123',
        title: 'Full Stack Developer',
        company: 'Gojek',
        status: 'saved',
      }

      mockSingle.mockResolvedValue({ data: mockNew, error: null })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      const result = await JobTrackerService.createApplication('user-123', {
        title: 'Full Stack Developer',
        company: 'Gojek',
      })

      expect(result).toHaveProperty('id')
      expect(result.title).toBe('Full Stack Developer')
    })
  })

  describe('updateApplication', () => {
    it('should update application status', async () => {
      const mockUpdated = {
        id: 'app-123',
        status: 'interview',
        notes: 'Phone screen scheduled',
      }

      mockSingle.mockResolvedValue({ data: mockUpdated, error: null })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      const result = await JobTrackerService.updateApplication('app-123', {
        status: 'interview',
        notes: 'Phone screen scheduled',
      })

      expect(result.status).toBe('interview')
    })
  })

  describe('deleteApplication', () => {
    it('should delete an application', async () => {
      mockEq.mockResolvedValue({ error: null })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      await expect(JobTrackerService.deleteApplication('app-123')).resolves.not.toThrow()
    })
  })

  describe('getStats', () => {
    it('should return application statistics', async () => {
      mockEq.mockResolvedValue({
        data: [
          { status: 'applied' },
          { status: 'applied' },
          { status: 'interview' },
          { status: 'offer' },
          { status: 'rejected' },
        ],
        error: null,
      })

      const { JobTrackerService } = await import('@/services/job-tracker.service')
      const result = await JobTrackerService.getStats('user-123')

      expect(result).toHaveProperty('total')
      expect(result).toHaveProperty('applied')
      expect(result).toHaveProperty('interview')
      expect(result.total).toBe(5)
    })
  })
})
