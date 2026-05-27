import { NextRequest, NextResponse } from 'next/server'
import { LatexPdfService } from '@/services/latex-pdf.service'
import { CVBuildData } from '@/types'

const DEFAULT_PDF_ERROR_ID = 'Gagal membuat PDF. Coba lagi.'
const DEFAULT_PDF_ERROR_EN = 'Failed to create PDF. Please try again.'

export async function POST(req: NextRequest) {
  let language: 'id' | 'en' = 'id'

  try {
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

// Temporary GET method for easy testing via browser URL
export async function GET(req: NextRequest) {
  const mockData: CVBuildData = {
    title: 'Resume',
    template: 'professional',
    personalInfo: {
      fullName: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '+62 812 3456 7890',
      location: 'Jakarta, Indonesia',
      linkedin: 'linkedin.com/in/budisantoso',
      website: 'github.com/budisantoso'
    },
    summary: 'Experienced Software Engineer testing the ATS PDF generator.',
    experience: [
      {
        id: '1',
        title: 'Software Engineer',
        company: 'Tech Corp & Co.',
        location: 'Jakarta',
        startDate: 'Jan 2021',
        endDate: '',
        current: true,
        description: 'Developed scalable Next.js applications.',
        highlights: [
          'Increased performance by 40% using Server Components',
          'Integrated with Stripe $ and Supabase %'
        ]
      }
    ],
    education: [
      {
        id: '1',
        degree: 'Bachelor of Computer Science',
        institution: 'Universitas Indonesia',
        location: 'Depok',
        startDate: '2016',
        endDate: '2020'
      }
    ],
    skills: ['React', 'Next.js', 'PostgreSQL', 'C#', 'C++'],
    projects: [
      {
        id: '1',
        name: 'CareerOps App',
        description: 'An AI-powered ATS resume builder.',
        technologies: ['Next.js', 'LaTeX']
      }
    ],
    certifications: []
  }

  const mockReq = new NextRequest(req.url, {
    method: 'POST',
    body: JSON.stringify(mockData)
  })

  return POST(mockReq)
}
