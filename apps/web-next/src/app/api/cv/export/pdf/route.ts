import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { LatexPdfService } from '@/services/latex-pdf.service'
import { CVBuildData } from '@/types'

const DEFAULT_PDF_ERROR_ID = 'Gagal membuat PDF. Coba lagi.'
const DEFAULT_PDF_ERROR_EN = 'Failed to create PDF. Please try again.'

export async function POST(req: NextRequest) {
  let language: 'id' | 'en' = 'id'

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data: CVBuildData & { language?: 'id' | 'en' } = await req.json()
    language = data.language === 'en' ? 'en' : 'id'
    
    // Convert JSON CV Data to a raw LaTeX string using the template
    const latexString = LatexPdfService.formatCvToLatex(data)
    
    // Send to LaTeXOnline API to compile into PDF
    const pdfBuffer = await LatexPdfService.compileToPdf(latexString)
    
    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="CV_${data.personalInfo.fullName.replace(/\s+/g, '_')}.pdf"`,
      },
    })
  } catch (error: unknown) {
    console.error('Failed to generate PDF via LaTeX:', error)
    return NextResponse.json({
      error: language === 'en' ? DEFAULT_PDF_ERROR_EN : DEFAULT_PDF_ERROR_ID,
    }, { status: 500 })
  }
}

