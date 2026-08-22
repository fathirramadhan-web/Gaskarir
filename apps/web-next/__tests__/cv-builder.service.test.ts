import { describe, it, expect, vi, beforeEach } from 'vitest'

// Chainable Supabase mock for raw client (cv-builder uses @supabase/supabase-js)
const mockSingle: any = vi.fn()
const mockEq: any = vi.fn(() => ({ select: mockSelect, order: mockOrder, single: mockSingle }))
const mockOrder: any = vi.fn(() => ({ data: [], error: null }))
const mockSelect: any = vi.fn(() => ({ eq: mockEq, order: mockOrder, single: mockSingle }))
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

describe('CVBuilderService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('saveAnalysis', () => {
    it('should save CV analysis', async () => {
      const mockResult = {
        id: 'analysis-123',
        user_id: 'user-123',
        file_name: 'resume.pdf',
        ats_score: 85,
      }

      mockSingle.mockResolvedValue({ data: mockResult, error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      const result = await CVBuilderService.saveAnalysis('user-123', {
        fileName: 'resume.pdf',
        cvText: 'Resume content...',
        atsScore: 85,
        keywordScore: 70,
        formatScore: 90,
        sectionFeedback: {},
        suggestions: {},
        matchedKeywords: ['React'],
        missingKeywords: ['TypeScript'],
      })

      expect(result).toHaveProperty('id')
      expect(result.ats_score).toBe(85)
    })

    it('should throw on save error', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Insert failed' } })

      const { CVBuilderService } = await import('@/services/cv-builder.service')

      await expect(CVBuilderService.saveAnalysis('user-123', {
        fileName: 'resume.pdf',
        cvText: 'content',
        atsScore: 0,
        keywordScore: 0,
        formatScore: 0,
        sectionFeedback: {},
        suggestions: {},
        matchedKeywords: [],
        missingKeywords: [],
      })).rejects.toThrow()
    })
  })

  describe('listAnalyses', () => {
    it('should return list of analyses', async () => {
      const mockAnalyses = [
        { id: '1', file_name: 'resume1.pdf', ats_score: 85 },
        { id: '2', file_name: 'resume2.pdf', ats_score: 72 },
      ]

      mockOrder.mockResolvedValue({ data: mockAnalyses, error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      const result = await CVBuilderService.listAnalyses('user-123')

      expect(result).toHaveLength(2)
      expect(result[0].ats_score).toBe(85)
    })
  })

  describe('createBuild', () => {
    it('should create a new CV build', async () => {
      const mockBuild = {
        id: 'build-123',
        user_id: 'user-123',
        title: 'My CV',
        template: 'modern',
      }

      mockSingle.mockResolvedValue({ data: mockBuild, error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      const result = await CVBuilderService.createBuild('user-123', {
        title: 'My CV',
        template: 'modern',
      })

      expect(result).toHaveProperty('id')
      expect(result.title).toBe('My CV')
    })
  })

  describe('updateBuild', () => {
    it('should update an existing CV build', async () => {
      const mockUpdated = {
        id: 'build-123',
        title: 'Updated CV',
        summary: 'New summary',
      }

      mockSingle.mockResolvedValue({ data: mockUpdated, error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      const result = await CVBuilderService.updateBuild('build-123', {
        title: 'Updated CV',
        summary: 'New summary',
      })

      expect(result.title).toBe('Updated CV')
    })
  })

  describe('getBuild', () => {
    it('should return a build by id', async () => {
      const mockBuild = {
        id: 'build-123',
        user_id: 'user-123',
        title: 'My CV',
        personal_info: { fullName: 'Test User' },
      }

      mockSingle.mockResolvedValue({ data: mockBuild, error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      const result = await CVBuilderService.getBuild('build-123')

      expect(result.id).toBe('build-123')
    })

    it('should throw when build not found', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Not found' } })

      const { CVBuilderService } = await import('@/services/cv-builder.service')

      await expect(CVBuilderService.getBuild('nonexistent')).rejects.toThrow()
    })
  })

  describe('deleteBuild', () => {
    it('should delete a build', async () => {
      mockEq.mockResolvedValue({ error: null })

      const { CVBuilderService } = await import('@/services/cv-builder.service')
      await expect(CVBuilderService.deleteBuild('build-123')).resolves.not.toThrow()
    })
  })
})
