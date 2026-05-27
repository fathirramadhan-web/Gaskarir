import { NextRequest, NextResponse } from 'next/server'
import { CvTailorService } from '@/services/cv-tailor.service'
import { CVBuildData } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { cvData, jobDescription } = await req.json()
    
    if (!cvData || !jobDescription) {
      return NextResponse.json(
        { error: 'cvData and jobDescription are required' }, 
        { status: 400 }
      )
    }

    const tailoredCvData = await CvTailorService.tailorCV(cvData, jobDescription)
    
    return NextResponse.json({ data: tailoredCvData }, { status: 200 })
  } catch (error: any) {
    console.error('API /cv/tailor error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
