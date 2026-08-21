import { describe, it, expect, vi, beforeEach } from 'vitest'

// Chainable Supabase mock
const mockSingle = vi.fn()
const mockEq = vi.fn(() => ({ select: mockSelect, single: mockSingle }))
const mockSelect = vi.fn(() => ({ eq: mockEq, single: mockSingle }))
const mockUpdate = vi.fn(() => ({ eq: mockEq }))
const mockFrom = vi.fn(() => ({ select: mockSelect, update: mockUpdate }))

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    from: mockFrom,
    auth: { getUser: vi.fn() },
  }),
}))

describe('ProfileService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getProfile', () => {
    it('should return profile when found', async () => {
      const mockProfile = {
        id: 'user-123',
        full_name: 'Test User',
        email: 'test@example.com',
        preferred_language: 'id',
        experience_level: 'mid',
        onboarding_completed: true,
      }

      mockSingle.mockResolvedValue({ data: mockProfile, error: null })

      const { ProfileService } = await import('@/services/profile.service')
      const result = await ProfileService.getProfile('user-123')

      expect(result).toEqual(mockProfile)
      expect(mockFrom).toHaveBeenCalledWith('profiles')
    })

    it('should throw when profile not found', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Not found' } })

      const { ProfileService } = await import('@/services/profile.service')

      await expect(ProfileService.getProfile('nonexistent')).rejects.toThrow()
    })

    it('should throw when data is null', async () => {
      mockSingle.mockResolvedValue({ data: null, error: null })

      const { ProfileService } = await import('@/services/profile.service')

      await expect(ProfileService.getProfile('user-123')).rejects.toThrow('Profile not found')
    })
  })

  describe('updateProfile', () => {
    it('should update profile with provided fields', async () => {
      const updatedProfile = {
        id: 'user-123',
        full_name: 'Updated Name',
        experience_level: 'senior',
        updated_at: new Date().toISOString(),
      }

      mockSingle.mockResolvedValue({ data: updatedProfile, error: null })

      const { ProfileService } = await import('@/services/profile.service')
      const result = await ProfileService.updateProfile('user-123', {
        fullName: 'Updated Name',
        experienceLevel: 'senior',
      })

      expect(result.full_name).toBe('Updated Name')
      expect(result.experience_level).toBe('senior')
    })

    it('should handle skills array update', async () => {
      const updatedProfile = {
        id: 'user-123',
        skills: ['React', 'TypeScript', 'Node.js'],
      }

      mockSingle.mockResolvedValue({ data: updatedProfile, error: null })

      const { ProfileService } = await import('@/services/profile.service')
      const result = await ProfileService.updateProfile('user-123', {
        skills: ['React', 'TypeScript', 'Node.js'],
      })

      expect(result.skills).toEqual(['React', 'TypeScript', 'Node.js'])
    })

    it('should throw when update fails', async () => {
      mockSingle.mockResolvedValue({ data: null, error: { message: 'Update failed' } })

      const { ProfileService } = await import('@/services/profile.service')

      await expect(ProfileService.updateProfile('user-123', { fullName: 'Test' })).rejects.toThrow()
    })
  })

  describe('recordSession', () => {
    it('should increment session count and return profile', async () => {
      const existingProfile = { id: 'user-123', total_sessions: 5, current_streak: 3 }
      const updatedProfile = { id: 'user-123', total_sessions: 6, current_streak: 3 }

      // First call (getProfile) returns existing; second call (update) returns updated
      mockSingle.mockResolvedValueOnce({ data: existingProfile, error: null })
      mockSingle.mockResolvedValueOnce({ data: updatedProfile, error: null })

      const { ProfileService } = await import('@/services/profile.service')
      const result = await ProfileService.recordSession('user-123')

      expect(result.total_sessions).toBe(6)
    })
  })
})
