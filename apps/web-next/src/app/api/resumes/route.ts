import { NextRequest, NextResponse } from 'next/server'
import { apiHandler, requireAuth, ApiError } from '@/lib/api-handler'
import { ResumeService } from '@/services/resume.service'
import {
  validateFileUpload,
  ValidationError,
  RESUME_ALLOWED_TYPES,
  RESUME_MAX_SIZE,
} from '@/lib/utils/validation'

export const GET = apiHandler(async () => {
  const { user } = await requireAuth()
  const resumes = await ResumeService.listResumes(user.id)
  return { data: resumes }
})

export const POST = apiHandler(async (request: NextRequest) => {
  const { user } = await requireAuth()

  const formData = await request.formData()
  const rawFile = formData.get('file') as File | null

  let file: File
  try {
    file = validateFileUpload(rawFile, {
      allowedTypes: RESUME_ALLOWED_TYPES,
      maxSizeBytes: RESUME_MAX_SIZE,
      label: 'Resume',
    })
  } catch (err) {
    if (err instanceof ValidationError) {
      throw new ApiError(400, 'VALIDATION_ERROR', err.message)
    }
    throw err
  }

  const resume = await ResumeService.uploadResume(user.id, file)
  return new NextResponse(JSON.stringify({ data: resume }), { status: 201 })
})
