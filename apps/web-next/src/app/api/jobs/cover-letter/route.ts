import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateCoverLetter } from '@/services/ai.service'

// POST /api/jobs/cover-letter — generate cover letter from CV + job
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json().catch(() => ({}))
    const cvText = typeof body.cvText === 'string' ? body.cvText.trim() : ''
    const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim().substring(0, 150) : ''
    const company = typeof body.company === 'string' ? body.company.trim().substring(0, 150) : undefined
    const jobDescription = typeof body.jobDescription === 'string' ? body.jobDescription.substring(0, 8000) : undefined

    if (!cvText) return NextResponse.json({ error: 'CV diperlukan. Upload CV atau pilih CV tersimpan dulu.' }, { status: 400 })
    if (!jobTitle) return NextResponse.json({ error: 'Judul lowongan wajib ada.' }, { status: 400 })

    const letter = await generateCoverLetter({ cvText, jobTitle, company, jobDescription, userId: user.id })
    return NextResponse.json({ data: { content: letter } })
  } catch (error: unknown) {
    console.error('[API Error]:', error)
    return NextResponse.json({ error: 'Server lagi error, coba lagi nanti.' }, { status: 500 })
  }
}
