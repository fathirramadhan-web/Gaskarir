import fs from 'fs'
import path from 'path'

const dict = {
  id: {
    education: 'Pendidikan',
    experience: 'Pengalaman Kerja',
    organizations: 'Organisasi',
    projects: 'Proyek',
    certifications: 'Sertifikasi',
    courses: 'Kursus \\& Pelatihan',
    achievements: 'Prestasi',
    extracurriculars: 'Ekstrakurikuler',
    skills: 'Keahlian Teknis',
    languages: 'Bahasa',
    hobbies: 'Hobi',
    socialMedias: 'Media Sosial',
    portfolios: 'Portofolio',
  },
  en: {
    education: 'Education',
    experience: 'Work Experience',
    organizations: 'Organizations',
    projects: 'Projects',
    certifications: 'Certifications',
    courses: 'Courses \\& Training',
    achievements: 'Achievements',
    extracurriculars: 'Extracurricular',
    skills: 'Technical Skills',
    languages: 'Languages',
    hobbies: 'Hobbies',
    socialMedias: 'Social Media',
    portfolios: 'Portfolios',
  },
} as const

type CvLanguage = keyof typeof dict

export class LatexPdfService {
  private static readonly compactListOptions = '[leftmargin=0.15in, label={}]'

  private static normalizeLatexText(text: string): string {
    return text
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, ' ')
      .replace(/\u00a0/g, ' ')
      .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
      .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
      .replace(/[\u2013\u2212]/g, '-')
      .replace(/\u2014/g, '--')
      .replace(/\u2026/g, '...')
      .replace(/[\u2022\u00b7]/g, '-')
      .replace(/\u2122/g, 'TM')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '')
  }

  /**
   * Escape special LaTeX characters.
   */
  static escapeLatex(text: string | null | undefined): string {
    if (!text) return ''
    return this.normalizeLatexText(String(text))
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/_/g, '\\_')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}')
  }

  static escapeLatexUrl(text: string | null | undefined): string {
    if (!text) return ''
    return this.normalizeLatexText(String(text).trim())
      .replace(/\\/g, '/')
      .replace(/\s+/g, '%20')
      .replace(/%/g, '\\%')
      .replace(/#/g, '\\#')
      .replace(/&/g, '\\&')
      .replace(/\$/g, '\\$')
      .replace(/_/g, '\\_')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/~/g, '\\string~')
      .replace(/\^/g, '\\string^')
  }

  private static normalizeUrl(text: string | null | undefined): string {
    const value = this.normalizeLatexText(String(text || '').trim())
    if (!value) return ''
    if (/^[a-z][a-z\d+.-]*:/i.test(value)) return value
    return `https://${value}`
  }

  private static displayUrl(text: string | null | undefined): string {
    return this.normalizeLatexText(String(text || '').trim())
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
  }

  private static listLines(text: string | null | undefined): string[] {
    if (!text) return []
    return String(text)
      .replace(/\r\n?/g, '\n')
      .split(/\n|\\n/g)
      .map(line => line.replace(/^\s*[-*\u2022\u00b7]+\s*/, '').trim())
      .filter(Boolean)
  }

  private static itemList(text: string | null | undefined): string {
    const items = this.listLines(text).map(line => `\\resumeItem{${this.escapeLatex(line)}}`)
    if (items.length === 0) return ''
    return `\\resumeItemListStart\n${items.join('\n')}\n\\resumeItemListEnd\n`
  }

  private static compactItemize(content: string): string {
    return `\\begin{itemize}${this.compactListOptions}\\small{\\item{\n${content}\n}}\n\\end{itemize}`
  }

  private static compactCompileLog(log: string): string {
    const lines = log
      .replace(/\u001b\[[0-9;]*m/g, '')
      .replace(/\r/g, '')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
    const errorIndex = lines.findIndex(line => line.startsWith('!') || /error/i.test(line))
    const excerpt = (errorIndex >= 0 ? lines.slice(errorIndex, errorIndex + 6) : lines.slice(0, 6)).join(' ')
    return excerpt.slice(0, 700) || 'Tidak ada log detail dari server.'
  }

  private static writeTarString(buffer: Buffer, offset: number, length: number, value: string): void {
    buffer.write(value.slice(0, length), offset, length, 'utf8')
  }

  private static writeTarOctal(buffer: Buffer, offset: number, length: number, value: number): void {
    const octal = value.toString(8).padStart(length - 1, '0').slice(-(length - 1))
    buffer.write(octal, offset, length - 1, 'ascii')
    buffer[offset + length - 1] = 0
  }

  private static createLatexTarball(latexString: string): Buffer {
    const fileName = 'main.tex'
    const fileContent = Buffer.from(latexString, 'utf8')
    const header = Buffer.alloc(512, 0)

    this.writeTarString(header, 0, 100, fileName)
    this.writeTarOctal(header, 100, 8, 0o644)
    this.writeTarOctal(header, 108, 8, 0)
    this.writeTarOctal(header, 116, 8, 0)
    this.writeTarOctal(header, 124, 12, fileContent.length)
    this.writeTarOctal(header, 136, 12, Math.floor(Date.now() / 1000))
    header.fill(0x20, 148, 156)
    header[156] = '0'.charCodeAt(0)
    this.writeTarString(header, 257, 6, 'ustar')
    this.writeTarString(header, 263, 2, '00')

    let checksum = 0
    for (const byte of header) checksum += byte
    const checksumText = checksum.toString(8).padStart(6, '0').slice(-6)
    header.write(checksumText, 148, 6, 'ascii')
    header[154] = 0
    header[155] = 0x20

    const paddingLength = (512 - (fileContent.length % 512)) % 512
    return Buffer.concat([
      header,
      fileContent,
      Buffer.alloc(paddingLength, 0),
      Buffer.alloc(1024, 0),
    ])
  }

  /**
   * Helper to format Month/Year.
   */
  static formatMonthYear(dateString: string | null | undefined, lang: CvLanguage): string {
    if (!dateString) return ''
    const value = String(dateString)
    const parts = value.split('-')
    if (parts.length < 2) return this.escapeLatex(value)
    const year = parts[0]
    const month = parts[1]
    if (!year || !month) return this.escapeLatex(value)
    const date = new Date(parseInt(year), parseInt(month) - 1)
    const formatted = date.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { month: 'short', year: 'numeric' })
    return this.escapeLatex(formatted)
  }

  private static formatEmploymentType(type: string | null | undefined, lang: CvLanguage): string {
    const value = String(type || '').trim()
    const labels: Record<string, { id: string, en: string }> = {
      'Penuh Waktu': { id: 'Penuh Waktu', en: 'Full-time' },
      Kontrak: { id: 'Kontrak', en: 'Contract' },
      'Pekerja Lepas': { id: 'Pekerja Lepas', en: 'Freelance' },
      Magang: { id: 'Magang', en: 'Internship' },
      'Full-time': { id: 'Penuh Waktu', en: 'Full-time' },
      Contract: { id: 'Kontrak', en: 'Contract' },
      Freelance: { id: 'Pekerja Lepas', en: 'Freelance' },
      Internship: { id: 'Magang', en: 'Internship' },
    }
    const label = labels[value]
    return this.escapeLatex(label ? label[lang] : value)
  }

  private static formatSkillType(type: string, lang: CvLanguage): string {
    if (type === 'Soft Skill') return lang === 'id' ? 'Soft Skill' : 'Soft Skills'
    if (type === 'Hard Skill') return lang === 'id' ? 'Hard Skill' : 'Hard Skills'
    return 'Software'
  }

  private static formatSkillRows(skills: any[], showSkillLevel: boolean, lang: CvLanguage): string {
    const rows = (['Soft Skill', 'Hard Skill', 'Software'] as const).map(type => {
      const items = skills.filter(skill => {
        const skillType = typeof skill === 'string' ? 'Soft Skill' : skill.type || 'Soft Skill'
        return skillType === type
      })
      if (items.length === 0) return ''
      const skillText = items.map(skill => {
        const name = typeof skill === 'string' ? skill : skill.name
        const level = typeof skill === 'string' ? undefined : skill.level
        const levelText = showSkillLevel && level ? ` (${level}/5)` : ''
        return `${this.escapeLatex(name)}${levelText}`
      }).join(', ')
      return `\\item\\small{\\textbf{${this.escapeLatex(this.formatSkillType(type, lang))}}{: ${skillText}}}`
    }).filter(Boolean)

    return `\\begin{itemize}${this.compactListOptions}\n${rows.join('\n')}\n\\end{itemize}`
  }

  /**
   * Parse CVBuildData into a LaTeX string.
   */
  static formatCvToLatex(cvData: any): string {
    const templatePath = path.join(process.cwd(), 'public', 'templates', 'cv-template.tex')
    let tex = fs.readFileSync(templatePath, 'utf8')
    const lang = (cvData.language === 'en' ? 'en' : 'id') as CvLanguage
    const t = dict[lang]

    const p = cvData.personalInfo || {}
    const linkedinUrl = this.normalizeUrl(p.linkedin)
    const websiteUrl = this.normalizeUrl(p.website)
    tex = tex.replace(/{{NAME}}/g, this.escapeLatex(p.fullName))

    const contactParts = []
    if (p.phone) contactParts.push(this.escapeLatex(p.phone))
    if (p.location) contactParts.push(this.escapeLatex(p.location))
    tex = tex.replace(/{{CONTACT_LINE}}/g, contactParts.join(' $|$ '))

    tex = tex.replace(/{{EMAIL_URL}}/g, this.escapeLatexUrl(p.email))
    tex = tex.replace(/{{EMAIL_DISPLAY}}/g, this.escapeLatex(p.email))

    tex = tex.replace(/{{LINKEDIN_URL}}/g, this.escapeLatexUrl(linkedinUrl))
    tex = tex.replace(/{{LINKEDIN_DISPLAY}}/g, p.linkedin ? this.escapeLatex(this.displayUrl(p.linkedin)) : '')

    const websiteLink = websiteUrl
      ? `  ~\n        \\href{${this.escapeLatexUrl(websiteUrl)}}{\\raisebox{-0.2\\height}\\faGlobe\\ \\underline{${this.escapeLatex(this.displayUrl(p.website))}}}`
      : ''
    tex = tex.replace(/{{WEBSITE_LINK}}/g, websiteLink)

    if (cvData.summary) {
      tex = tex.replace(/{{SUMMARY_SECTION}}/g, `\\vspace{5pt}\n\\small{${this.escapeLatex(cvData.summary)}}\\vspace{5pt}`)
    } else {
      tex = tex.replace(/{{SUMMARY_SECTION}}/g, '')
    }

    if (Array.isArray(cvData.education) && cvData.education.length > 0) {
      const eduTex = cvData.education.map((edu: any) => {
        const dateStr = `${this.formatMonthYear(edu.startDate, lang)} -- ${edu.current ? (lang === 'id' ? 'Sekarang' : 'Present') : this.formatMonthYear(edu.endDate, lang)}`
        let block = `\\resumeSubheading{${this.escapeLatex(edu.institution)}}{${dateStr}}{${this.escapeLatex(edu.degree)}}{${this.escapeLatex(edu.city || edu.location || '')}}\n`
        if (edu.gpa) {
          block += `\\resumeItem{\\textbf{GPA/IPK:} ${this.escapeLatex(edu.gpa)}${edu.maxGpa ? '/' + this.escapeLatex(edu.maxGpa) : ''}}\n`
        }
        block += this.itemList(edu.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{EDUCATION_SECTION}}/g, `\\section{${t.education}}\n  \\resumeSubHeadingListStart\n${eduTex}  \\resumeSubHeadingListEnd`)
    } else {
      tex = tex.replace(/{{EDUCATION_SECTION}}/g, '')
    }

    if (Array.isArray(cvData.experience) && cvData.experience.length > 0) {
      const expTex = cvData.experience.map((job: any) => {
        const dateStr = `${this.formatMonthYear(job.startDate, lang)} -- ${job.current ? (lang === 'id' ? 'Sekarang' : 'Present') : this.formatMonthYear(job.endDate, lang)}`
        const employmentType = this.formatEmploymentType(job.type, lang)
        const titleLine = [this.escapeLatex(job.title), employmentType].filter(Boolean).join(' $|$ ')
        let block = `\\resumeSubheading{${this.escapeLatex(job.company)}}{${dateStr}}{${titleLine}}{${this.escapeLatex(job.location || '')}}\n`
        const items = this.listLines(job.description).map(line => `\\resumeItem{${this.escapeLatex(line)}}`)
        if (Array.isArray(job.highlights)) {
          job.highlights.filter(Boolean).forEach((highlight: string) => {
            items.push(`\\resumeItem{${this.escapeLatex(highlight)}}`)
          })
        }
        if (items.length > 0) {
          block += `\\resumeItemListStart\n${items.join('\n')}\n\\resumeItemListEnd`
        }
        return block
      }).join('\n')
      tex = tex.replace(/{{EXPERIENCE_SECTION}}/g, `\\section{${t.experience}}\n  \\resumeSubHeadingListStart\n${expTex}\n  \\resumeSubHeadingListEnd`)
    } else {
      tex = tex.replace(/{{EXPERIENCE_SECTION}}/g, '')
    }

    const custom = cvData.custom_sections && !Array.isArray(cvData.custom_sections) ? cvData.custom_sections : {}

    if (Array.isArray(custom.organizations) && custom.organizations.length > 0) {
      const orgTex = custom.organizations.map((org: any) => {
        const dateStr = `${this.formatMonthYear(org.startDate, lang)} -- ${org.current ? (lang === 'id' ? 'Sekarang' : 'Present') : this.formatMonthYear(org.endDate, lang)}`
        let block = `\\resumeSubheading{${this.escapeLatex(org.organization)}}{${dateStr}}{${this.escapeLatex(org.role)}}{${this.escapeLatex(org.city || '')}}\n`
        block += this.itemList(org.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{ORGANIZATIONS_SECTION}}/g, `\\section{${t.organizations}}\n  \\resumeSubHeadingListStart\n${orgTex}  \\resumeSubHeadingListEnd`)
    } else {
      tex = tex.replace(/{{ORGANIZATIONS_SECTION}}/g, '')
    }

    if (Array.isArray(cvData.projects) && cvData.projects.length > 0) {
      const projTex = cvData.projects.map((proj: any) => {
        const techStr = Array.isArray(proj.technologies) && proj.technologies.length > 0
          ? ` $|$ \\emph{${this.escapeLatex(proj.technologies.join(', '))}}`
          : ''
        let block = `\\resumeProjectHeading{\\textbf{${this.escapeLatex(proj.name)}}${techStr}}{}\n`
        block += this.itemList(proj.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{PROJECTS_SECTION}}/g, `\\section{${t.projects}}\n\\resumeSubHeadingListStart\n${projTex}\n\\resumeSubHeadingListEnd`)
    } else {
      tex = tex.replace(/{{PROJECTS_SECTION}}/g, '')
    }

    const certs = Array.isArray(cvData.certifications) && cvData.certifications.length > 0
      ? cvData.certifications
      : custom.certifications
    if (Array.isArray(certs) && certs.length > 0) {
      const certTex = certs.map((cert: any) => {
        const verificationUrl = this.normalizeUrl(cert.url)
        const verificationLink = verificationUrl ? ` $|$ \\href{${this.escapeLatexUrl(verificationUrl)}}{${lang === 'id' ? 'Verifikasi' : 'Verify'}}` : ''
        const issuerInfo = `${this.escapeLatex(cert.issuer)}${cert.credentialId ? ` $|$ ID: ${this.escapeLatex(cert.credentialId)}` : ''}${verificationLink}`
        return `\\resumeCertification{${this.escapeLatex(cert.name)}}{${this.formatMonthYear(cert.date, lang)}}{${issuerInfo}}`
      }).join('\n')
      tex = tex.replace(/{{CERTIFICATIONS_SECTION}}/g, `\\section{${t.certifications}}\n  \\resumeSubHeadingListStart\n${certTex}\n  \\resumeSubHeadingListEnd`)
    } else {
      tex = tex.replace(/{{CERTIFICATIONS_SECTION}}/g, '')
    }

    if (Array.isArray(custom.courses) && custom.courses.length > 0) {
      const courseTex = custom.courses.map((course: any) => {
        const dateStr = `${this.formatMonthYear(course.startDate, lang)} -- ${course.current ? (lang === 'id' ? 'Sekarang' : 'Present') : this.formatMonthYear(course.endDate, lang)}`
        let block = `\\resumeSubheadingContinue{\\textbf{${this.escapeLatex(course.name)}} $|$ \\emph{${this.escapeLatex(course.organizer)}}}{${dateStr}}\n`
        block += this.itemList(course.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{COURSES_SECTION}}/g, `\\section{${t.courses}}\n  \\begin{itemize}[leftmargin=0.0in, label={}]\n  \\item\n${courseTex}\n  \\end{itemize}`)
    } else {
      tex = tex.replace(/{{COURSES_SECTION}}/g, '')
    }

    if (Array.isArray(custom.achievements) && custom.achievements.length > 0) {
      const achTex = custom.achievements.map((achievement: any) => {
        let block = `\\resumeSubheadingContinue{\\textbf{${this.escapeLatex(achievement.name)}} $|$ \\emph{${this.escapeLatex(achievement.organizer)} (${this.escapeLatex(achievement.level)})}}{${this.escapeLatex(achievement.year)}}\n`
        block += this.itemList(achievement.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{ACHIEVEMENTS_SECTION}}/g, `\\section{${t.achievements}}\n  \\begin{itemize}[leftmargin=0.0in, label={}]\n  \\item\n${achTex}\n  \\end{itemize}`)
    } else {
      tex = tex.replace(/{{ACHIEVEMENTS_SECTION}}/g, '')
    }

    if (Array.isArray(custom.extracurriculars) && custom.extracurriculars.length > 0) {
      const extTex = custom.extracurriculars.map((item: any) => {
        const dateStr = `${this.formatMonthYear(item.startDate, lang)} -- ${item.current ? (lang === 'id' ? 'Sekarang' : 'Present') : this.formatMonthYear(item.endDate, lang)}`
        let block = `\\resumeSubheadingContinue{\\textbf{${this.escapeLatex(item.name)}} $|$ \\emph{${this.escapeLatex(item.role)}}}{${dateStr}}\n`
        block += this.itemList(item.description)
        return block
      }).join('\n')
      tex = tex.replace(/{{EXTRACURRICULARS_SECTION}}/g, `\\section{${t.extracurriculars}}\n  \\begin{itemize}[leftmargin=0.0in, label={}]\n  \\item\n${extTex}\n  \\end{itemize}`)
    } else {
      tex = tex.replace(/{{EXTRACURRICULARS_SECTION}}/g, '')
    }

    if (Array.isArray(cvData.skills) && cvData.skills.length > 0) {
      tex = tex.replace(/{{SKILLS_SECTION}}/g, `\\section{${t.skills}}\n\\vspace{-7pt}\n${this.formatSkillRows(cvData.skills, cvData.showSkillLevel !== false, lang)}`)
    } else {
      tex = tex.replace(/{{SKILLS_SECTION}}/g, '')
    }

    if (Array.isArray(custom.languages) && custom.languages.length > 0) {
      const langStr = custom.languages.map((item: any) => `${this.escapeLatex(item.name)} (${this.escapeLatex(item.fluency)})`).join(', ')
      tex = tex.replace(/{{LANGUAGES_SECTION}}/g, `\\section{${t.languages}}\n\\vspace{-7pt}\n${this.compactItemize(langStr)}`)
    } else {
      tex = tex.replace(/{{LANGUAGES_SECTION}}/g, '')
    }

    if (Array.isArray(custom.hobbies) && custom.hobbies.length > 0) {
      const hobbyStr = custom.hobbies.map((hobby: any) => this.escapeLatex(hobby.name)).join(', ')
      tex = tex.replace(/{{HOBBIES_SECTION}}/g, `\\section{${t.hobbies}}\n\\vspace{-7pt}\n${this.compactItemize(hobbyStr)}`)
    } else {
      tex = tex.replace(/{{HOBBIES_SECTION}}/g, '')
    }

    if (Array.isArray(custom.socialMedias) && custom.socialMedias.length > 0) {
      const socialTex = custom.socialMedias
        .map((item: any) => `\\textbf{${this.escapeLatex(item.platform)}}{: ${this.escapeLatex(item.url || '@' + item.username)}}`)
        .join(' $|$ ')
      tex = tex.replace(/{{SOCIAL_MEDIAS_SECTION}}/g, `\\section{${t.socialMedias}}\n\\vspace{-7pt}\n${this.compactItemize(socialTex)}`)
    } else {
      tex = tex.replace(/{{SOCIAL_MEDIAS_SECTION}}/g, '')
    }

    if (Array.isArray(custom.portfolios) && custom.portfolios.length > 0) {
      const portTex = custom.portfolios.map((item: any) => {
        const url = this.normalizeUrl(item.url)
        const text = this.escapeLatex(this.displayUrl(item.url))
        return url
          ? `\\textbf{${this.escapeLatex(item.name)}}{: \\href{${this.escapeLatexUrl(url)}}{${text}}}`
          : `\\textbf{${this.escapeLatex(item.name)}}`
      }).join(' $|$ ')
      tex = tex.replace(/{{PORTFOLIOS_SECTION}}/g, `\\section{${t.portfolios}}\n\\vspace{-7pt}\n${this.compactItemize(portTex)}`)
    } else {
      tex = tex.replace(/{{PORTFOLIOS_SECTION}}/g, '')
    }

    if (Array.isArray(custom.customItems) && custom.customItems.length > 0) {
      const customTex = custom.customItems.map((item: any) => {
        return `\\section{${this.escapeLatex(item.sectionTitle)}}\n\\vspace{-7pt}\n${this.compactItemize(this.escapeLatex(item.content))}`
      }).join('\n')
      tex = tex.replace(/{{CUSTOM_SECTIONS}}/g, customTex)
    } else {
      tex = tex.replace(/{{CUSTOM_SECTIONS}}/g, '')
    }

    return tex
  }

  /**
   * Request PDF from LaTeXOnline API.
   */
  static async compileToPdf(latexString: string): Promise<ArrayBuffer> {
    const url = new URL('https://latexonline.cc/data')
    url.searchParams.set('command', 'pdflatex')
    url.searchParams.set('target', 'main.tex')

    try {
      const archive = this.createLatexTarball(latexString)
      const formData = new FormData()
      formData.set('file', new Blob([new Uint8Array(archive)], { type: 'application/x-tar' }), 'cv.tar')
      const response = await fetch(url, { method: 'POST', body: formData })

      if (!response.ok) {
        const log = await response.text().catch(() => '')
        throw new Error(`Gagal kompilasi LaTeX (HTTP ${response.status}). ${this.compactCompileLog(log)}`)
      }

      return await response.arrayBuffer()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      if (message.startsWith('Gagal kompilasi LaTeX')) {
        throw new Error(message)
      }
      throw new Error(`Gagal menghubungi layanan PDF: ${message}`)
    }
  }
}
