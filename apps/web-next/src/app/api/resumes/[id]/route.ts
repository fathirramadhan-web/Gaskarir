import { NextRequest } from 'next/server'
import { apiHandler, requireAuth } from '@/lib/api-handler'
import { ResumeService } from '@/services/resume.service'

export const GET = apiHandler(async (
  _request: NextRequest,
  { params }: { params: Promise<Record<string, string>> }
) => {
  const { user } = await requireAuth()
  const { id } = await params
  const resume = await ResumeService.getResume(id, user.id)
  return { data: resume }
})

export const DELETE = apiHandler(async (
  _request: NextRequest,
  { params }: { params: Promise<Record<string, string>> }
) => {
  const { user } = await requireAuth()
  const { id } = await params
  await ResumeService.deleteResume(id, user.id)
  return { data: { message: 'Resume berhasil dihapus.' } }
})
