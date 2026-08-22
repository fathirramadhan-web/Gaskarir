import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  HeadingLevel,
  TabStopPosition,
  TabStopType,
} from 'docx'

interface PersonalInfo {
  fullName?: string
  role?: string
  email?: string
  phone?: string
  location?: string
  linkedin?: string
  website?: string
}

interface ExperienceItem {
  type?: string
  title: string
  company: string
  location?: string
  startDate: string
  endDate: string
  current: boolean
  description?: string
}

interface EducationItem {
  degree: string
  institution: string
  city?: string
  startDate: string
  endDate: string
  current?: boolean
  description?: string
  gpa?: string
  maxGpa?: string
}

interface LanguageItem {
  name: string
  fluency: string
}

interface OrganizationItem {
  organization: string
  role: string
  city?: string
  current?: boolean
  startDate?: string
  endDate?: string
  description?: string
}

interface CertificationItem {
  name: string
  issuer: string
  date?: string
  credentialId?: string
  url?: string
}

interface NamedItem {
  name?: string
  type?: string
  level?: number
  location?: string
  organizer?: string
  startDate?: string
  endDate?: string
  current?: boolean
  year?: string
  role?: string
  description?: string
}

interface HobbyItem {
  name: string
}

interface SocialMediaItem {
  platform: string
  url: string
  username?: string
}

interface PortfolioItem {
  name?: string
  title?: string
  url?: string
  description?: string
}

interface CustomItem {
  sectionTitle?: string
  title?: string
  content?: string
  description?: string
}

function sectionTitle(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 240, after: 80 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 22,
        font: 'Times New Roman',
      }),
    ],
  })
}

function entryRow(left: string, right: string, bold = false, italic = false): Paragraph {
  return new Paragraph({
    spacing: { after: 20 },
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    children: [
      new TextRun({
        text: left,
        bold,
        italics: italic,
        size: 19,
        font: 'Times New Roman',
      }),
      new TextRun({
        text: '\t',
      }),
      new TextRun({
        text: right,
        size: 19,
        font: 'Times New Roman',
      }),
    ],
  })
}

function bulletPoint(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 20 },
    indent: { left: 360 },
    bullet: { level: 0 },
    children: [
      new TextRun({
        text,
        size: 18,
        font: 'Times New Roman',
      }),
    ],
  })
}

function formatMonthYear(dateString?: string) {
  if (!dateString) return ''
  const parts = dateString.split('-')
  if (parts.length < 2) return dateString
  const year = parts[0]
  const month = parts[1]
  if (!year || !month) return dateString
  const date = new Date(parseInt(year), parseInt(month) - 1)
  return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const pi: PersonalInfo = data.personalInfo || {}
    const experiences: ExperienceItem[] = data.experience || []
    const educations: EducationItem[] = data.education || []
    const skills = (data.skills || []) as NamedItem[]
    const languages: LanguageItem[] = data.custom_sections?.languages || []
    const organizations: OrganizationItem[] = data.custom_sections?.organizations || []
    const certifications: CertificationItem[] = data.certifications || []
    const summary: string = data.summary || ''

    const children: Paragraph[] = []

    // --- Header: Name ---
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: (pi.fullName || 'NAMA ANDA').toUpperCase(),
            bold: true,
            size: 36,
            font: 'Times New Roman',
          }),
        ],
      })
    )

    // --- Contact row ---
    const contactParts: TextRun[] = []
    const contactItems = [
      { text: pi.phone, isLink: false },
      { text: pi.email, isLink: true, link: `mailto:${pi.email}` },
      { text: pi.linkedin, isLink: true, link: pi.linkedin?.startsWith('http') ? pi.linkedin : `https://${pi.linkedin}` },
      { text: pi.website, isLink: true, link: pi.website?.startsWith('http') ? pi.website : `https://${pi.website}` },
    ].filter(item => item.text)

    contactItems.forEach((item, i) => {
      if (i > 0) {
        contactParts.push(new TextRun({ text: '  |  ', size: 18, font: 'Times New Roman' }))
      }
      contactParts.push(
        new TextRun({
          text: item.text!,
          size: 18,
          font: 'Times New Roman',
          color: item.isLink ? '1D4ED8' : '000000',
        })
      )
    })

    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 20 },
          children: contactParts,
        })
      )
    }

    // --- Address ---
    if (pi.location) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: pi.location,
              size: 18,
              font: 'Times New Roman',
            }),
          ],
        })
      )
    }

    // --- Summary ---
    if (summary) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: summary,
              size: 19,
              font: 'Times New Roman',
            }),
          ],
        })
      )
    }

    // --- PENDIDIKAN ---
    if (educations.length > 0) {
      children.push(sectionTitle('PENDIDIKAN'))
      for (const edu of educations) {
        children.push(entryRow(edu.institution, edu.city || '', true))
        const degreeStr = edu.degree + (edu.gpa ? ` | IPK: ${edu.gpa}${edu.maxGpa ? '/' + edu.maxGpa : ''}` : '')
        children.push(entryRow(degreeStr, `${formatMonthYear(edu.startDate)} — ${edu.current ? 'Sekarang' : formatMonthYear(edu.endDate)}`, false, true))
        if (edu.description) {
          const lines = edu.description.split('\n').filter(Boolean)
          for (const line of lines) {
            const clean = line.replace(/^[-•]\s*/, '')
            children.push(bulletPoint(clean))
          }
        }
      }
    }

    // --- PENGALAMAN KERJA ---
    const workExp = experiences.filter(e => e.type !== 'Magang')
    if (workExp.length > 0) {
      children.push(sectionTitle('PENGALAMAN KERJA'))
      for (const exp of workExp) {
        children.push(entryRow(exp.company, exp.location || '', true))
        children.push(
          entryRow(
            exp.title,
            `${formatMonthYear(exp.startDate)} — ${exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}`,
            false,
            true
          )
        )
        if (exp.description) {
          const lines = exp.description.split('\n').filter(Boolean)
          for (const line of lines) {
            const clean = line.replace(/^[-•]\s*/, '')
            children.push(bulletPoint(clean))
          }
        }
      }
    }

    // --- PENGALAMAN MAGANG ---
    const internExp = experiences.filter(e => e.type === 'Magang')
    if (internExp.length > 0) {
      children.push(sectionTitle('PENGALAMAN MAGANG'))
      for (const exp of internExp) {
        children.push(entryRow(exp.company, exp.location || '', true))
        children.push(
          entryRow(
            exp.title,
            `${formatMonthYear(exp.startDate)} — ${exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}`,
            false,
            true
          )
        )
        if (exp.description) {
          const lines = exp.description.split('\n').filter(Boolean)
          for (const line of lines) {
            const clean = line.replace(/^[-•]\s*/, '')
            children.push(bulletPoint(clean))
          }
        }
      }
    }

    // --- ORGANISASI ---
    if (organizations.length > 0) {
      children.push(sectionTitle('ORGANISASI'))
      for (const org of organizations) {
        children.push(entryRow(org.role, org.city || '', true))
        children.push(
          entryRow(
            org.organization,
            `${formatMonthYear(org.startDate)} — ${org.current ? 'Sekarang' : formatMonthYear(org.endDate)}`,
            false,
            true
          )
        )
        if (org.description) {
          const lines = org.description.split('\n').filter(Boolean)
          for (const line of lines) {
            const clean = line.replace(/^[-•]\s*/, '')
            children.push(bulletPoint(clean))
          }
        }
      }
    }

    // --- SERTIFIKASI ---
    if (certifications.length > 0) {
      children.push(sectionTitle('SERTIFIKASI'))
      for (const cert of certifications) {
        children.push(entryRow(cert.name, formatMonthYear(cert.date) || '', true))
        children.push(
          entryRow(
            `${cert.issuer} ${cert.credentialId ? '| ID: ' + cert.credentialId : ''}`,
            '',
            false,
            true
          )
        )
      }
    }
    // --- SKILL ---
    if (skills.length > 0) {
      children.push(sectionTitle('SKILL'))
      const showLevel = data.showSkillLevel !== false
      for (const type of ['Soft Skill', 'Hard Skill', 'Software']) {
        const items = skills.filter((s: NamedItem) => (s.type || 'Soft Skill') === type)
        if (items.length === 0) continue
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: type + '    ', bold: true, size: 19, font: 'Times New Roman' }),
              new TextRun({
                text: items.map((s: NamedItem) => showLevel ? `${s.name} (${s.level || 3}/5)` : s.name).join(', '),
                size: 19,
                font: 'Times New Roman',
              }),
            ],
          })
        )
      }
    }

    // --- KURSUS ---
    const courses: NamedItem[] = data.custom_sections?.courses || []
    if (courses.length > 0) {
      children.push(sectionTitle('KURSUS & PELATIHAN'))
      for (const c of courses) {
        children.push(entryRow(c.name || '', c.location || '', true))
        children.push(entryRow(c.organizer || '', `${formatMonthYear(c.startDate)} — ${c.current ? 'Sekarang' : formatMonthYear(c.endDate)}`, false, true))
        if (c.description) {
          const lines = c.description.split('\n').filter(Boolean)
          for (const line of lines) {
            children.push(bulletPoint(line.replace(/^[-•]\s*/, '')))
          }
        }
      }
    }

    // --- PRESTASI ---
    const achievements: NamedItem[] = data.custom_sections?.achievements || []
    if (achievements.length > 0) {
      children.push(sectionTitle('PRESTASI'))
      for (const a of achievements) {
        children.push(entryRow(a.name || '', a.year || '', true))
        children.push(entryRow(`${a.organizer || ''} — ${a.level ?? ''}`, '', false, true))
        if (a.description) {
          const lines = a.description.split('\n').filter(Boolean)
          for (const line of lines) {
            children.push(bulletPoint(line.replace(/^[-•]\s*/, '')))
          }
        }
      }
    }

    // --- EKSKUL ---
    const extracurriculars: NamedItem[] = data.custom_sections?.extracurriculars || []
    if (extracurriculars.length > 0) {
      children.push(sectionTitle('EKSTRAKURIKULER'))
      for (const e of extracurriculars) {
        children.push(entryRow(e.name || '', '', true))
        children.push(entryRow(e.role || '', `${formatMonthYear(e.startDate)} — ${e.current ? 'Sekarang' : formatMonthYear(e.endDate)}`, false, true))
        if (e.description) {
          const lines = e.description.split('\n').filter(Boolean)
          for (const line of lines) {
            children.push(bulletPoint(line.replace(/^[-•]\s*/, '')))
          }
        }
      }
    }

    // --- HOBI ---
    const hobbies: HobbyItem[] = data.custom_sections?.hobbies || []
    if (hobbies.length > 0) {
      children.push(sectionTitle('HOBI'))
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: hobbies.map((h: HobbyItem) => h.name).join(', '), size: 19, font: 'Times New Roman' })],
        })
      )
    }

    // --- MEDIA SOSIAL ---
    const socialMedias: SocialMediaItem[] = data.custom_sections?.socialMedias || []
    if (socialMedias.length > 0) {
      children.push(sectionTitle('MEDIA SOSIAL'))
      for (const s of socialMedias) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: (s.platform || '') + '    ', bold: true, size: 19, font: 'Times New Roman' }),
              new TextRun({ text: s.url || `@${s.username || ''}`, size: 19, font: 'Times New Roman' }),
            ],
          })
        )
      }
    }

    // --- PORTOFOLIO ---
    const portfolios: PortfolioItem[] = data.custom_sections?.portfolios || []
    if (portfolios.length > 0) {
      children.push(sectionTitle('PORTOFOLIO'))
      for (const p of portfolios) {
        children.push(entryRow(p.name || p.title || '', '', true))
        children.push(entryRow(p.url || '', '', false, true))
        if (p.description) {
          const lines = p.description.split('\n').filter(Boolean)
          for (const line of lines) {
            children.push(bulletPoint(line.replace(/^[-•]\s*/, '')))
          }
        }
      }
    }

    // --- CUSTOM ---
    const customItems: CustomItem[] = data.custom_sections?.customItems || []
    for (const c of customItems) {
      children.push(sectionTitle((c.sectionTitle || '').toUpperCase()))
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: c.content || '', size: 19, font: 'Times New Roman' })],
        })
      )
    }

    // --- BAHASA ---
    if (languages.length > 0) {
      children.push(sectionTitle('BAHASA'))
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: languages.map(l => `${l.name} (${l.fluency})`).join(', '),
              size: 19,
              font: 'Times New Roman',
            }),
          ],
        })
      )
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 720,
                bottom: 720,
                left: 1080,
                right: 1080,
              },
            },
          },
          children,
        },
      ],
    })

    const buf = await Packer.toBuffer(doc)

    // @ts-expect-error - Packer.toBuffer returns Node Buffer; NextResponse accepts BodyInit
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${pi.fullName || 'CV'}.docx"`,
      },
    })
  } catch (error: unknown) {
    console.error('Error generating DOCX:', error)
    return NextResponse.json({ error: 'Gagal membuat file DOCX' }, { status: 500 })
  }
}
