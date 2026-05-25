'use client'

import React, { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './builder.module.css'
import { SOFT_SKILLS, HARD_SKILLS, SOFTWARE_SKILLS } from './skills-data'

const STEPS = [
  { id: 1, title: 'Info Pribadi', icon: 'person' },
  { id: 2, title: 'Pendidikan', icon: 'school' },
  { id: 3, title: 'Pengalaman', icon: 'work' },
  { id: 4, title: 'Organisasi', icon: 'group' },
  { id: 5, title: 'Sertifikasi', icon: 'workspace_premium' },
  { id: 6, title: 'Bahasa', icon: 'language' },
  { id: 7, title: 'Lainnya', icon: 'star' },
  { id: 8, title: 'Preview', icon: 'visibility' },
]

interface PersonalInfo {
  firstName: string
  lastName: string
  fullName: string
  role: string
  email: string
  phone: string
  location: string
  linkedin: string
  website: string
}

interface Experience {
  id: string
  type: string // e.g. 'Penuh Waktu', 'Magang'
  title: string
  company: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

interface Certification {
  id: string
  name: string
  issuer: string
  date: string
  credentialId?: string
  url?: string
}

interface Language {
  id: string
  name: string
  fluency: string
}

interface Organization {
  id: string
  role: string
  organization: string
  city: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

interface Course {
  id: string; name: string; organizer: string;
  startDate: string; endDate: string; current: boolean;
  location: string; url: string; description: string;
}

interface Achievement {
  id: string; name: string; organizer: string;
  level: string; year: string; description: string;
}

interface SocialMedia {
  id: string; platform: string; username: string; url: string;
}

interface Hobby {
  id: string; name: string;
}

interface Extracurricular {
  id: string; name: string; role: string;
  startDate: string; endDate: string; current: boolean;
  description: string;
}

interface Portfolio {
  id: string; name: string; url: string; description: string;
}

interface CustomSectionItem {
  id: string; sectionTitle: string; content: string;
}

interface Education {
  id: string
  degreeLevel?: string
  fieldOfStudy?: string
  degree: string
  institution: string
  city?: string
  startDate: string
  endDate: string
  current?: boolean
  gpa: string
  maxGpa?: string
  description?: string
}

export default function CVBuilderPage() {
  const router = useRouter()
  const previewRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)
  const [generatingAI, setGeneratingAI] = useState<string | null>(null)
  const [profileData, setProfileData] = useState<{
    education: Education[],
    experience: Experience[],
    organizations: Organization[],
    certifications: Certification[],
    languages: any[],
    skills: any[]
  }>({ education: [], experience: [], organizations: [], certifications: [], languages: [], skills: [] })

  React.useEffect(() => {
    async function loadHistoricalData() {
      try {
        const res = await fetch('/api/cv/builds')
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const eduMap = new Map()
          const expMap = new Map()
          const orgMap = new Map()
          const certMap = new Map()
          const langMap = new Map()
          const skillMap = new Map()

          json.data.forEach((build: any) => {
            if (Array.isArray(build.education)) {
              build.education.forEach((edu: Education) => {
                const key = `${edu.institution}-${edu.degree}`
                if (!eduMap.has(key)) eduMap.set(key, edu)
              })
            }
            if (Array.isArray(build.experience)) {
              build.experience.forEach((exp: Experience) => {
                const key = `${exp.company}-${exp.title}`
                if (!expMap.has(key)) expMap.set(key, exp)
              })
            }
            if (build.custom_sections) {
              const cs = build.custom_sections
              if (Array.isArray(cs.organizations)) {
                cs.organizations.forEach((org: Organization) => {
                  const key = `${org.organization}-${org.role}`
                  if (!orgMap.has(key)) orgMap.set(key, org)
                })
              }
              if (Array.isArray(cs.languages)) {
                cs.languages.forEach((lang: any) => {
                  const key = lang.name
                  if (!langMap.has(key)) langMap.set(key, lang)
                })
              }
            }
            if (Array.isArray(build.certifications)) {
              build.certifications.forEach((cert: Certification) => {
                const key = `${cert.name}-${cert.issuer}`
                if (!certMap.has(key)) certMap.set(key, cert)
              })
            }
            if (Array.isArray(build.skills)) {
              build.skills.forEach((s: any) => {
                const key = typeof s === 'string' ? s : s.name
                if (!skillMap.has(key)) skillMap.set(key, s)
              })
            }
          })

          setProfileData({
            education: Array.from(eduMap.values()),
            experience: Array.from(expMap.values()),
            organizations: Array.from(orgMap.values()),
            certifications: Array.from(certMap.values()),
            languages: Array.from(langMap.values()),
            skills: Array.from(skillMap.values())
          })
        }
      } catch (err) {
        console.error('Gagal memuat data histori:', err)
      }
    }
    loadHistoricalData()
  }, [])

  function formatMonthYear(dateString: string) {
    if (!dateString) return ''
    const parts = dateString.split('-')
    if (parts.length < 2) return dateString
    const year = parts[0]
    const month = parts[1]
    if (!year || !month) return dateString
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  }

  async function handleGenerateAI(section: string, contextObj: any, setter: (val: string) => void) {
    try {
      setGeneratingAI(section)
      const res = await fetch('/api/cv/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, context: contextObj, language: 'id' })
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Gagal generate dengan AI')
      if (json.data?.content) setter(json.data.content)
    } catch (err: any) {
      setErrorModal({ title: 'Gagal', message: err.message })
    } finally {
      setGeneratingAI(null)
    }
  }

  function handleFormat(type: 'bold' | 'italic' | 'list' | 'link', setter: (val: string) => void, currentValue: string) {
    const activeEl = document.activeElement as HTMLTextAreaElement
    if (!activeEl || activeEl.tagName !== 'TEXTAREA') return
    const start = activeEl.selectionStart
    const end = activeEl.selectionEnd
    const selectedText = currentValue.substring(start, end)
    let replacement = ''
    if (type === 'bold') replacement = `**${selectedText || 'Teks Tebal'}**`
    if (type === 'italic') replacement = `*${selectedText || 'Teks Miring'}*`
    if (type === 'list') replacement = `\n• ${selectedText || 'Poin'}`
    if (type === 'link') replacement = `[${selectedText || 'Teks Tautan'}](https://)`
    if (replacement) {
      const newValue = currentValue.substring(0, start) + replacement + currentValue.substring(end)
      setter(newValue)
      setTimeout(() => {
        activeEl.focus()
        activeEl.setSelectionRange(start + replacement.length, start + replacement.length)
      }, 0)
    }
  }

  // Form state
  const [template, setTemplate] = useState('professional')
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    firstName: '', lastName: '', fullName: '', role: '', email: '', phone: '', location: '', linkedin: '', website: '',
  })
  const [summary, setSummary] = useState('')
  const [experience, setExperience] = useState<Experience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [orgModal, setOrgModal] = useState<'select' | 'form' | null>(null)
  const [editingOrgId, setEditingOrgId] = useState<string | null>(null)
  const [orgForm, setOrgForm] = useState<Partial<Organization>>({})

  function openOrgSelect() {
    setOrgModal('select')
  }

  function openOrgForm(org?: Organization) {
    if (org) {
      setEditingOrgId(org.id)
      setOrgForm(org)
    } else {
      setEditingOrgId(null)
      setOrgForm({ role: '', organization: '', city: '', startDate: '', endDate: '', current: false, description: '' })
    }
    setOrgModal('form')
  }

  function saveOrgForm() {
    if (!orgForm.role?.trim() && !orgForm.organization?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya jabatan atau nama organisasi.' })
      return
    }
    const finalOrg = { ...orgForm, id: editingOrgId || crypto.randomUUID() } as Organization
    if (editingOrgId) {
      setOrganizations(organizations.map(o => o.id === editingOrgId ? finalOrg : o))
    } else {
      setOrganizations([...organizations, finalOrg])
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        organizations: [finalOrg, ...prev.organizations.filter(o => o.organization !== finalOrg.organization || o.role !== finalOrg.role)]
      }))
    }
    setOrgModal(null)
  }

  function deleteOrganization(id: string) {
    setOrganizations(organizations.filter(o => o.id !== id))
  }

  const [certifications, setCertifications] = useState<Certification[]>([])
  const [certModal, setCertModal] = useState<'select' | 'form' | null>(null)
  const [editingCertId, setEditingCertId] = useState<string | null>(null)
  const [certForm, setCertForm] = useState<Partial<Certification>>({})

  const [langModal, setLangModal] = useState<'select' | 'form' | null>(null)
  const [editingLangId, setEditingLangId] = useState<string | null>(null)
  const [langForm, setLangForm] = useState<Partial<Language>>({})

  function openCertSelect() { setCertModal('select') }
  function openCertForm(cert?: Certification) {
    if (cert) {
      setEditingCertId(cert.id)
      setCertForm(cert)
    } else {
      setEditingCertId(null)
      setCertForm({ name: '', issuer: '', date: '', credentialId: '', url: '' })
    }
    setCertModal('form')
  }
  function saveCertForm() {
    if (!certForm.name?.trim() && !certForm.issuer?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya nama sertifikasi atau penerbit.' })
      return
    }
    const finalCert = { ...certForm, id: editingCertId || crypto.randomUUID() } as Certification
    if (editingCertId) {
      setCertifications(certifications.map(c => c.id === editingCertId ? finalCert : c))
    } else {
      setCertifications([...certifications, finalCert])
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        certifications: [finalCert, ...prev.certifications.filter(c => c.name !== finalCert.name || c.issuer !== finalCert.issuer)]
      }))
    }
    setCertModal(null)
  }
  function deleteCertification(id: string) {
    setCertifications(certifications.filter(c => c.id !== id))
  }

  function openLangSelect() { setLangModal('select') }
  function openLangForm(lang?: any) {
    if (lang) {
      setEditingLangId(lang.id || lang.name)
      setLangForm(lang)
    } else {
      setEditingLangId(null)
      setLangForm({ name: '', fluency: '' })
    }
    setLangModal('form')
  }
  function saveLangForm() {
    if (!langForm.name?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi nama bahasa.' })
      return
    }
    const finalLang = { ...langForm, id: editingLangId || crypto.randomUUID() } as any
    if (editingLangId) {
      setLanguages(languages.map((l: any) => (l.id || l.name) === editingLangId ? finalLang : l))
    } else {
      setLanguages([...languages, finalLang])
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        languages: [finalLang, ...prev.languages.filter((l: any) => l.name !== finalLang.name)]
      }))
    }
    setLangModal(null)
  }
  function deleteLanguage(id: string) {
    setLanguages(languages.filter((l: any) => (l.id || l.name) !== id))
  }

  // Lainnya - Section Picker
  const [sectionPickerOpen, setSectionPickerOpen] = useState(false)
  const [activeSections, setActiveSections] = useState<string[]>([])

  // Skill modal & state
  const [showSkillLevel, setShowSkillLevel] = useState(true)
  const [skillModalOpen, setSkillModalOpen] = useState(false)
  const [skillEditModal, setSkillEditModal] = useState(false)
  const [skillTab, setSkillTab] = useState<'soft' | 'hard' | 'software'>('soft')
  const [skillSearch, setSkillSearch] = useState('')
  const [selectedSkillsInModal, setSelectedSkillsInModal] = useState<string[]>([])
  const [editingSkillIdx, setEditingSkillIdx] = useState<number | null>(null)
  const [skillEditForm, setSkillEditForm] = useState<{ type: string; name: string; level: number }>({ type: 'Soft Skill', name: '', level: 3 })
  function openSkillModal() {
    setSelectedSkillsInModal([])
    setSkillSearch('')
    setSkillTab('soft')
    setSkillModalOpen(true)
  }
  function toggleSkillInModal(skill: string) {
    setSelectedSkillsInModal(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])
  }
  function resolveSkillType(name: string): string {
    if (SOFT_SKILLS.includes(name)) return 'Soft Skill'
    if (HARD_SKILLS.includes(name)) return 'Hard Skill'
    if (SOFTWARE_SKILLS.includes(name)) return 'Software'
    return 'Soft Skill'
  }
  function confirmSkillModal() {
    const newItems = selectedSkillsInModal
      .filter(name => !skills.some((s: any) => s.name === name))
      .map(name => ({ type: resolveSkillType(name), name, level: 3 }))
    setSkills([...skills, ...newItems] as any)
    setSkillModalOpen(false)
  }
  function getFilteredSkills() {
    const list = skillTab === 'soft' ? SOFT_SKILLS : skillTab === 'hard' ? HARD_SKILLS : SOFTWARE_SKILLS
    if (!skillSearch) return list
    return list.filter(s => s.toLowerCase().includes(skillSearch.toLowerCase()))
  }
  function openSkillEdit(idx: number) {
    const s = (skills as any)[idx]
    setEditingSkillIdx(idx)
    setSkillEditForm({ type: s.type || 'Soft Skill', name: s.name || s, level: s.level || 3 })
    setSkillEditModal(true)
  }
  function saveSkillEdit() {
    if (!skillEditForm.name?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi nama skill.' })
      return
    }
    if (editingSkillIdx !== null) {
      const updated = [...skills] as any[]
      updated[editingSkillIdx] = { ...skillEditForm }
      setSkills(updated as any)
    } else {
      const newSkill = { ...skillEditForm }
      setSkills([...skills, newSkill] as any)
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        skills: [newSkill, ...prev.skills.filter(s => s.name !== newSkill.name)]
      }))
    }
    setSkillEditModal(false)
  }
  function openNewSkillEdit() {
    setEditingSkillIdx(null)
    setSkillEditForm({ type: 'Soft Skill', name: '', level: 3 })
    setSkillEditModal(true)
  }
  const LEVEL_LABELS = ['', 'Pemula', 'Dasar', 'Menengah', 'Mahir', 'Ahli']

  // Courses
  const [courses, setCourses] = useState<Course[]>([])
  const [courseModal, setCourseModal] = useState<'select' | 'form' | null>(null)
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null)
  const [courseForm, setCourseForm] = useState<Partial<Course>>({})
  function openCourseForm(c?: Course) {
    if (c) { setEditingCourseId(c.id); setCourseForm(c) }
    else { setEditingCourseId(null); setCourseForm({ name:'', organizer:'', startDate:'', endDate:'', current:false, location:'', url:'', description:'' }) }
    setCourseModal('form')
  }
  function saveCourseForm() {
    if (!courseForm.name?.trim() && !courseForm.organizer?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya nama kursus atau penyelenggara.' })
      return
    }
    const f = { ...courseForm, id: editingCourseId || crypto.randomUUID() } as Course
    if (editingCourseId) setCourses(courses.map(c => c.id === editingCourseId ? f : c))
    else setCourses([...courses, f])
    setCourseModal(null)
  }
  function deleteCourse(id: string) { setCourses(courses.filter(c => c.id !== id)) }

  // Achievements
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [achievementModal, setAchievementModal] = useState<'select' | 'form' | null>(null)
  const [editingAchId, setEditingAchId] = useState<string | null>(null)
  const [achForm, setAchForm] = useState<Partial<Achievement>>({})
  function openAchForm(a?: Achievement) {
    if (a) { setEditingAchId(a.id); setAchForm(a) }
    else { setEditingAchId(null); setAchForm({ name:'', organizer:'', level:'', year:'', description:'' }) }
    setAchievementModal('form')
  }
  function saveAchForm() {
    if (!achForm.name?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi nama prestasi.' })
      return
    }
    const f = { ...achForm, id: editingAchId || crypto.randomUUID() } as Achievement
    if (editingAchId) setAchievements(achievements.map(a => a.id === editingAchId ? f : a))
    else setAchievements([...achievements, f])
    setAchievementModal(null)
  }
  function deleteAchievement(id: string) { setAchievements(achievements.filter(a => a.id !== id)) }

  // Social Media
  const [socialMedias, setSocialMedias] = useState<SocialMedia[]>([])
  const [socialModal, setSocialModal] = useState<'select' | 'form' | null>(null)
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null)
  const [socialForm, setSocialForm] = useState<Partial<SocialMedia>>({})

  function generateSocialUrl(platform: string, username: string): string {
    if (!platform || !username) return ''
    const u = username.replace(/^@/, '')
    const map: Record<string, string> = {
      'LinkedIn': `https://www.linkedin.com/in/${u}`,
      'GitHub': `https://github.com/${u}`,
      'Instagram': `https://www.instagram.com/${u}`,
      'Twitter/X': `https://x.com/${u}`,
      'YouTube': `https://www.youtube.com/@${u}`,
      'Dribbble': `https://dribbble.com/${u}`,
      'Behance': `https://www.behance.net/${u}`,
      'Facebook': `https://www.facebook.com/${u}`,
      'TikTok': `https://www.tiktok.com/@${u}`,
      'Medium': `https://medium.com/@${u}`,
    }
    return map[platform] || ''
  }
  function updateSocialForm(patch: Partial<SocialMedia>) {
    const updated = { ...socialForm, ...patch }
    if (patch.platform || patch.username) {
      updated.url = generateSocialUrl(updated.platform || '', updated.username || '')
    }
    setSocialForm(updated)
  }
  function openSocialForm(s?: SocialMedia) {
    if (s) { setEditingSocialId(s.id); setSocialForm(s) }
    else { setEditingSocialId(null); setSocialForm({ platform:'', username:'', url:'' }) }
    setSocialModal('form')
  }
  function saveSocialForm() {
    if (!socialForm.platform || !socialForm.username?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap pilih platform dan isi username.' })
      return
    }
    const f = { ...socialForm, id: editingSocialId || crypto.randomUUID() } as SocialMedia
    if (editingSocialId) setSocialMedias(socialMedias.map(s => s.id === editingSocialId ? f : s))
    else setSocialMedias([...socialMedias, f])
    setSocialModal(null)
  }
  function deleteSocialMedia(id: string) { setSocialMedias(socialMedias.filter(s => s.id !== id)) }

  // Hobbies
  const [hobbies, setHobbies] = useState<Hobby[]>([])
  const [hobbyModal, setHobbyModal] = useState<'select' | 'form' | null>(null)
  const [editingHobbyId, setEditingHobbyId] = useState<string | null>(null)
  const [hobbyForm, setHobbyForm] = useState<Partial<Hobby>>({})
  function openHobbyForm(h?: Hobby) {
    if (h) { setEditingHobbyId(h.id); setHobbyForm(h) }
    else { setEditingHobbyId(null); setHobbyForm({ name:'' }) }
    setHobbyModal('form')
  }
  function saveHobbyForm() {
    if (!hobbyForm.name?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi nama hobi.' })
      return
    }
    const f = { ...hobbyForm, id: editingHobbyId || crypto.randomUUID() } as Hobby
    if (editingHobbyId) setHobbies(hobbies.map(h => h.id === editingHobbyId ? f : h))
    else setHobbies([...hobbies, f])
    setHobbyModal(null)
  }
  function deleteHobby(id: string) { setHobbies(hobbies.filter(h => h.id !== id)) }

  // Extracurricular
  const [extracurriculars, setExtracurriculars] = useState<Extracurricular[]>([])
  const [extModal, setExtModal] = useState<'select' | 'form' | null>(null)
  const [editingExtId, setEditingExtId] = useState<string | null>(null)
  const [extForm, setExtForm] = useState<Partial<Extracurricular>>({})
  function openExtForm(e?: Extracurricular) {
    if (e) { setEditingExtId(e.id); setExtForm(e) }
    else { setEditingExtId(null); setExtForm({ name:'', role:'', startDate:'', endDate:'', current:false, description:'' }) }
    setExtModal('form')
  }
  function saveExtForm() {
    if (!extForm.name?.trim() && !extForm.role?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya nama kegiatan atau peran.' })
      return
    }
    const f = { ...extForm, id: editingExtId || crypto.randomUUID() } as Extracurricular
    if (editingExtId) setExtracurriculars(extracurriculars.map(e => e.id === editingExtId ? f : e))
    else setExtracurriculars([...extracurriculars, f])
    setExtModal(null)
  }
  function deleteExtracurricular(id: string) { setExtracurriculars(extracurriculars.filter(e => e.id !== id)) }

  // Portfolio
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [portfolioModal, setPortfolioModal] = useState<'select' | 'form' | null>(null)
  const [editingPortId, setEditingPortId] = useState<string | null>(null)
  const [portForm, setPortForm] = useState<Partial<Portfolio>>({})
  function openPortForm(p?: Portfolio) {
    if (p) { setEditingPortId(p.id); setPortForm(p) }
    else { setEditingPortId(null); setPortForm({ name:'', url:'', description:'' }) }
    setPortfolioModal('form')
  }
  function savePortForm() {
    if (!portForm.name?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi nama portofolio.' })
      return
    }
    const f = { ...portForm, id: editingPortId || crypto.randomUUID() } as Portfolio
    if (editingPortId) setPortfolios(portfolios.map(p => p.id === editingPortId ? f : p))
    else setPortfolios([...portfolios, f])
    setPortfolioModal(null)
  }
  function deletePortfolio(id: string) { setPortfolios(portfolios.filter(p => p.id !== id)) }

  // Custom Sections
  const [customItems, setCustomItems] = useState<CustomSectionItem[]>([])
  const [customModal, setCustomModal] = useState<'select' | 'form' | null>(null)
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null)
  const [customForm, setCustomForm] = useState<Partial<CustomSectionItem>>({})
  function openCustomForm(c?: CustomSectionItem) {
    if (c) { setEditingCustomId(c.id); setCustomForm(c) }
    else { setEditingCustomId(null); setCustomForm({ sectionTitle:'', content:'' }) }
    setCustomModal('form')
  }
  function saveCustomForm() {
    if (!customForm.sectionTitle?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi judul bagian custom.' })
      return
    }
    const f = { ...customForm, id: editingCustomId || crypto.randomUUID() } as CustomSectionItem
    if (editingCustomId) setCustomItems(customItems.map(c => c.id === editingCustomId ? f : c))
    else setCustomItems([...customItems, f])
    setCustomModal(null)
  }
  function deleteCustomItem(id: string) { setCustomItems(customItems.filter(c => c.id !== id)) }

  function addSection(type: string) {
    if (!activeSections.includes(type)) setActiveSections([...activeSections, type])
    setSectionPickerOpen(false)
  }
  function removeSection(type: string) {
    setActiveSections(activeSections.filter(s => s !== type))
  }
  const [skills, setSkills] = useState<any[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [languages, setLanguages] = useState<{name: string, fluency: string}[]>([])
  const [languageInput, setLanguageInput] = useState('')
  const [fluencyInput, setFluencyInput] = useState('')

  // Experience Modal State
  const [expModal, setExpModal] = useState<'select' | 'form' | null>(null)
  const [editingExpId, setEditingExpId] = useState<string | null>(null)
  const [expForm, setExpForm] = useState<Partial<Experience>>({})

  function openExpSelect() {
    setExpModal('select')
  }

  function openExpForm(exp?: Experience) {
    if (exp) {
      setEditingExpId(exp.id)
      setExpForm(exp)
    } else {
      setEditingExpId(null)
      setExpForm({
        type: 'Penuh Waktu', title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: ''
      })
    }
    setExpModal('form')
  }

  function saveExpForm() {
    if (!expForm.title?.trim() && !expForm.company?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya posisi atau nama perusahaan.' })
      return
    }
    const finalExp = { ...expForm, id: editingExpId || crypto.randomUUID() } as Experience
    if (editingExpId) {
      setExperience(experience.map(e => e.id === editingExpId ? finalExp : e))
    } else {
      setExperience([...experience, finalExp])
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        experience: [finalExp, ...prev.experience.filter(e => e.company !== finalExp.company || e.title !== finalExp.title)]
      }))
    }
    setExpModal(null)
  }

  function deleteExperience(id: string) {
    setExperience(experience.filter(e => e.id !== id))
  }

  // Modal State
  const [eduModal, setEduModal] = useState<'select' | 'form' | null>(null)
  const [editingEduId, setEditingEduId] = useState<string | null>(null)
  const [eduForm, setEduForm] = useState<Partial<Education>>({})

  function openEduSelect() {
    setEduModal('select')
  }

  function openEduForm(edu?: Education) {
    if (edu) {
      setEditingEduId(edu.id)
      setEduForm(edu)
    } else {
      setEditingEduId(null)
      setEduForm({
        degreeLevel: '', fieldOfStudy: '', degree: '', institution: '', city: '', startDate: '', endDate: '', current: false, gpa: '', maxGpa: '', description: ''
      })
    }
    setEduModal('form')
  }

  function saveEduForm() {
    if (!eduForm.institution?.trim() && !eduForm.degreeLevel && !eduForm.fieldOfStudy?.trim()) {
      setErrorModal({ title: 'Data Tidak Lengkap', message: 'Harap isi setidaknya nama institusi atau jenjang pendidikan.' })
      return
    }
    const finalDegree = [eduForm.degreeLevel, eduForm.fieldOfStudy].filter(Boolean).join(' - ')
    const finalEdu = { ...eduForm, degree: finalDegree, id: editingEduId || crypto.randomUUID() } as Education
    if (editingEduId) {
      setEducation(education.map(e => e.id === editingEduId ? finalEdu : e))
    } else {
      setEducation([...education, finalEdu])
      // Add to historical pool
      setProfileData(prev => ({
        ...prev,
        education: [finalEdu, ...prev.education.filter(e => e.institution !== finalEdu.institution || e.degree !== finalEdu.degree)]
      }))
    }
    setEduModal(null)
  }

  function deleteEducation(id: string) {
    setEducation(education.filter(e => e.id !== id))
  }

  function addSkill() {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
      setSkillInput('')
    }
  }

  function addLanguage() {
    if (languageInput.trim() && fluencyInput.trim()) {
      setLanguages([...languages, { name: languageInput.trim(), fluency: fluencyInput.trim() }])
      setLanguageInput('')
      setFluencyInput('')
    }
  }

  function removeLanguage(idx: number) {
    setLanguages(languages.filter((_, i) => i !== idx))
  }

  function removeSkill(skill: string) {
    setSkills(skills.filter(s => s !== skill))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch('/api/cv/builds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: personalInfo.fullName ? `CV - ${personalInfo.fullName}` : 'Untitled CV',
          template,
          personalInfo,
          summary,
          experience,
          education,
          skills,
          showSkillLevel,
          certifications,
          custom_sections: { languages, organizations, courses, achievements, socialMedias, extracurriculars, hobbies, portfolios, customItems },
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan')
    } catch (err: any) {
      setErrorModal({ title: 'Gagal', message: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function handleDownloadPDF() {
    try {
      const { jsPDF } = await import('jspdf')

      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageW = pdf.internal.pageSize.getWidth()
      const pageH = pdf.internal.pageSize.getHeight()
      const marginL = 20
      const marginR = 20
      const contentW = pageW - marginL - marginR
      let y = 20

      function checkPage(need: number) {
        if (y + need > pageH - 15) {
          pdf.addPage()
          y = 20
        }
      }

      // --- Header: Name ---
      pdf.setFont('times', 'bold')
      pdf.setFontSize(22)
      const name = (personalInfo.fullName || 'NAMA ANDA').toUpperCase()
      pdf.text(name, pageW / 2, y, { align: 'center' })
      y += 8

      // --- Contact row ---
      pdf.setFont('times', 'normal')
      pdf.setFontSize(9)
      const contacts = [personalInfo.phone, personalInfo.email, personalInfo.linkedin, personalInfo.website].filter(Boolean)
      if (contacts.length > 0) {
        const contactStr = contacts.join('  |  ')
        // Render with blue links
        const parts = contactStr.split('  |  ')
        const fullW = pdf.getTextWidth(parts.join('  |  '))
        let cx = (pageW - fullW) / 2
        parts.forEach((part, i) => {
          if (i > 0) {
            pdf.setTextColor(0, 0, 0)
            pdf.text('  |  ', cx, y)
            cx += pdf.getTextWidth('  |  ')
          }
          // email, linkedin, website in blue
          if (part === personalInfo.email || part === personalInfo.linkedin || part === personalInfo.website) {
            pdf.setTextColor(29, 78, 216)
          } else {
            pdf.setTextColor(0, 0, 0)
          }
          pdf.text(part, cx, y)
          cx += pdf.getTextWidth(part)
        })
        pdf.setTextColor(0, 0, 0)
        y += 4.5
      }

      // --- Address ---
      if (personalInfo.location) {
        pdf.setFontSize(9)
        pdf.text(personalInfo.location, pageW / 2, y, { align: 'center' })
        y += 5
      }

      // --- Summary ---
      if (summary) {
        y += 2
        pdf.setFont('times', 'normal')
        pdf.setFontSize(9.5)
        const sumLines = pdf.splitTextToSize(summary, contentW)
        checkPage(sumLines.length * 4)
        pdf.text(sumLines, marginL, y)
        y += sumLines.length * 4 + 3
      }

      // Helper: draw section title with underline
      function drawSectionTitle(title: string) {
        y += 2
        checkPage(10)
        pdf.setFont('times', 'bold')
        pdf.setFontSize(11)
        pdf.text(title, marginL, y)
        y += 1
        pdf.setLineWidth(0.5)
        pdf.line(marginL, y, pageW - marginR, y)
        y += 5
      }

      // Helper: draw a row with left text and right text
      function drawRow(left: string, right: string, fontStyle: 'bold' | 'italic' | 'normal' = 'normal', fontSize = 9.5) {
        checkPage(6)
        pdf.setFont('times', fontStyle)
        pdf.setFontSize(fontSize)
        if (right) {
          pdf.text(left, marginL, y)
          pdf.setFont('times', 'normal')
          pdf.text(right, pageW - marginR, y, { align: 'right' })
        } else {
          pdf.text(left, marginL, y)
        }
        y += 4.5
      }

      // Helper: draw bullet points
      function drawBullets(text: string) {
        pdf.setFont('times', 'normal')
        pdf.setFontSize(9)
        const lines = text.split('\n').filter(Boolean)
        for (const line of lines) {
          const clean = line.replace(/^[-•]\s*/, '')
          const wrapped = pdf.splitTextToSize(clean, contentW - 8)
          checkPage(wrapped.length * 4)
          pdf.text('•', marginL + 2, y)
          pdf.text(wrapped, marginL + 6, y)
          y += wrapped.length * 4
        }
      }

      // --- PENDIDIKAN ---
      if (education.length > 0) {
        drawSectionTitle('PENDIDIKAN')
        for (const edu of education) {
          drawRow(edu.institution, edu.city || '', 'bold')
          const degreeStr = edu.degree + (edu.gpa ? ` | IPK: ${edu.gpa}${edu.maxGpa ? '/' + edu.maxGpa : ''}` : '')
          drawRow(degreeStr, `${formatMonthYear(edu.startDate)} — ${edu.current ? 'Sekarang' : formatMonthYear(edu.endDate)}`, 'italic')
          if (edu.description) {
            drawBullets(edu.description)
          }
          y += 1
        }
      }

      // --- PENGALAMAN KERJA ---
      const workExp = experience.filter(e => e.type !== 'Magang')
      if (workExp.length > 0) {
        drawSectionTitle('PENGALAMAN KERJA')
        for (const exp of workExp) {
          drawRow(exp.company, exp.location || '', 'bold')
          drawRow(exp.title, `${formatMonthYear(exp.startDate)} — ${exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}`, 'italic')
          if (exp.description) {
            drawBullets(exp.description)
          }
          y += 2
        }
      }

      // --- PENGALAMAN MAGANG ---
      const internExp = experience.filter(e => e.type === 'Magang')
      if (internExp.length > 0) {
        drawSectionTitle('PENGALAMAN MAGANG')
        for (const exp of internExp) {
          drawRow(exp.company, exp.location || '', 'bold')
          drawRow(exp.title, `${formatMonthYear(exp.startDate)} — ${exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}`, 'italic')
          if (exp.description) {
            drawBullets(exp.description)
          }
          y += 2
        }
      }

      // --- ORGANISASI ---
      if (organizations.length > 0) {
        drawSectionTitle('ORGANISASI')
        for (const org of organizations) {
          drawRow(org.role, org.city || '', 'bold')
          drawRow(org.organization, `${formatMonthYear(org.startDate)} — ${org.current ? 'Sekarang' : formatMonthYear(org.endDate)}`, 'italic')
          if (org.description) {
            drawBullets(org.description)
          }
          y += 2
        }
      }


      // --- SERTIFIKASI ---
      if (certifications.length > 0) {
        drawSectionTitle('SERTIFIKASI')
        for (const cert of certifications) {
          drawRow(cert.name, formatMonthYear(cert.date), 'bold')
          drawRow(`${cert.issuer} ${cert.credentialId ? '| ID: ' + cert.credentialId : ''}`, '', 'italic')
          y += 2
        }
      }
      // --- SKILL ---
      if (skills.length > 0) {
        drawSectionTitle('SKILL')
        for (const type of ['Soft Skill', 'Hard Skill', 'Software']) {
          const items = skills.filter((s: any) => s.type === type)
          if (items.length === 0) continue
          checkPage(6)
          pdf.setFont('times', 'bold')
          pdf.setFontSize(9.5)
          pdf.text(type, marginL, y)
          const labelW = pdf.getTextWidth(type + '    ')
          pdf.setFont('times', 'normal')
          const skillStr = items.map((s: any) => showSkillLevel ? `${s.name} (${s.level}/5)` : s.name).join(', ')
          const wrappedSkill = pdf.splitTextToSize(skillStr, contentW - labelW)
          pdf.text(wrappedSkill, marginL + labelW, y)
          y += wrappedSkill.length * 4 + 1
        }
        y += 2
      }

      // --- KURSUS ---
      if (courses.length > 0) {
        drawSectionTitle('KURSUS & PELATIHAN')
        for (const c of courses) {
          drawRow(c.name, c.location || '', 'bold')
          drawRow(c.organizer, `${formatMonthYear(c.startDate)} — ${c.current ? 'Sekarang' : formatMonthYear(c.endDate)}`, 'italic')
          if (c.description) drawBullets(c.description)
          y += 2
        }
      }

      // --- PRESTASI ---
      if (achievements.length > 0) {
        drawSectionTitle('PRESTASI')
        for (const a of achievements) {
          drawRow(a.name, a.year, 'bold')
          drawRow(`${a.organizer} — ${a.level}`, '', 'italic')
          if (a.description) drawBullets(a.description)
          y += 2
        }
      }

      // --- EKSKUL ---
      if (extracurriculars.length > 0) {
        drawSectionTitle('EKSTRAKURIKULER')
        for (const e of extracurriculars) {
          drawRow(e.name, '', 'bold')
          drawRow(e.role, `${formatMonthYear(e.startDate)} — ${e.current ? 'Sekarang' : formatMonthYear(e.endDate)}`, 'italic')
          if (e.description) drawBullets(e.description)
          y += 2
        }
      }

      // --- HOBI ---
      if (hobbies.length > 0) {
        drawSectionTitle('HOBI')
        pdf.setFont('times', 'normal')
        pdf.setFontSize(9.5)
        const hobbyText = hobbies.map(h => h.name).join(', ')
        const hobbyLines = pdf.splitTextToSize(hobbyText, contentW)
        checkPage(hobbyLines.length * 4)
        pdf.text(hobbyLines, marginL, y)
        y += hobbyLines.length * 4 + 2
      }

      // --- MEDIA SOSIAL ---
      if (socialMedias.length > 0) {
        drawSectionTitle('MEDIA SOSIAL')
        for (const s of socialMedias) {
          checkPage(6)
          pdf.setFont('times', 'bold')
          pdf.setFontSize(9.5)
          pdf.text(s.platform, marginL, y)
          const labelW = pdf.getTextWidth(s.platform + '    ')
          pdf.setFont('times', 'normal')
          pdf.text(s.url || `@${s.username}`, marginL + labelW, y)
          y += 4
        }
        y += 2
      }

      // --- PORTOFOLIO ---
      if (portfolios.length > 0) {
        drawSectionTitle('PORTOFOLIO')
        for (const p of portfolios) {
          drawRow(p.name, '', 'bold')
          drawRow(p.url, '', 'italic')
          if (p.description) drawBullets(p.description)
          y += 2
        }
      }

      // --- CUSTOM ---
      for (const c of customItems) {
        drawSectionTitle((c.sectionTitle || '').toUpperCase())
        pdf.setFont('times', 'normal')
        pdf.setFontSize(9.5)
        const cLines = pdf.splitTextToSize(c.content, contentW)
        checkPage(cLines.length * 4)
        pdf.text(cLines, marginL, y)
        y += cLines.length * 4 + 2
      }

      // --- BAHASA ---
      if (languages.length > 0) {
        drawSectionTitle('BAHASA')
        pdf.setFont('times', 'normal')
        pdf.setFontSize(9.5)
        const langText = languages.map(l => `${l.name} (${l.fluency})`).join(', ')
        const langLines = pdf.splitTextToSize(langText, contentW)
        checkPage(langLines.length * 4)
        pdf.text(langLines, marginL, y)
        y += langLines.length * 4 + 2
      }

      pdf.save(`${personalInfo.fullName || 'CV'}.pdf`)
    } catch (err: any) {
      console.error('PDF generation failed:', err)
      setErrorModal({ title: 'Gagal', message: 'Gagal membuat PDF. Coba lagi.' })
    }
  }

  async function handleDownloadDOCX() {
    try {
      const res = await fetch('/api/cv/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template,
          personalInfo,
          summary,
          experience,
          education,
          skills,
          showSkillLevel,
          certifications,
          custom_sections: { languages, organizations, courses, achievements, socialMedias, extracurriculars, hobbies, portfolios, customItems },
        }),
      })

      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error || 'Gagal membuat DOCX')
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${personalInfo.fullName || 'CV'}.docx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err: any) {
      console.error('DOCX generation failed:', err)
      setErrorModal({ title: 'Gagal', message: err.message || 'Gagal membuat DOCX. Pastikan file template sudah ada.' })
    }
  }

  return (
    <div className={styles.page}>
      {/* Error Modal */}
      {errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`}>error</span>
            <h2 className={styles.modalTitle}>{errorModal.title}</h2>
            <p className={styles.modalDesc}>{errorModal.message}</p>
            <button className={styles.modalBtn} onClick={() => setErrorModal(null)}>Mengerti</button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.title}>CV Builder</div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={styles.container}>
        {/* Timeline */}
        <div className={styles.timeline}>
          <div className={styles.timelineLine} />
          <div
            className={styles.timelineActiveLine}
            style={{ width: `calc((${step - 1} / ${STEPS.length - 1}) * (100% - 80px))` }}
          />
          {STEPS.map((s) => {
            const isPast = step > s.id
            const isCurrent = step === s.id
            return (
              <div key={s.id} className={styles.stepItem}>
                <div
                  className={`${styles.stepCircle} ${isCurrent ? styles.stepCircleActive : ''} ${isPast ? styles.stepCircleDone : ''}`}
                  onClick={() => setStep(s.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {isPast ? (
                    <span className="material-symbols-outlined" style={{ color: '#000' }}>check</span>
                  ) : (
                    <span className="material-symbols-outlined">{s.icon}</span>
                  )}
                </div>
                <div className={`${styles.stepLabel} ${isCurrent ? styles.stepLabelActive : ''}`}>
                  <div>{s.title}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Informasi Pribadi</h2>
              <p className={styles.stepHeaderDesc}>Isi data dasar yang akan tampil di header CV.</p>
            </div>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Nama Depan</label>
                <input
                  className={styles.formInput}
                  placeholder="John"
                  value={personalInfo.firstName}
                  onChange={(e) => {
                    const firstName = e.target.value
                    setPersonalInfo(prev => ({ ...prev, firstName, fullName: `${firstName} ${prev.lastName}`.trim() }))
                  }}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Nama Belakang</label>
                <input
                  className={styles.formInput}
                  placeholder="Doe"
                  value={personalInfo.lastName}
                  onChange={(e) => {
                    const lastName = e.target.value
                    setPersonalInfo(prev => ({ ...prev, lastName, fullName: `${prev.firstName} ${lastName}`.trim() }))
                  }}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Alamat</label>
              <textarea
                className={styles.formTextarea}
                placeholder="Jl. Contoh No. 123, Jakarta"
                value={personalInfo.location}
                onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                rows={2}
              />
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Email</label>
                <input
                  className={styles.formInput}
                  type="email"
                  placeholder="johndoe@gmail.com"
                  value={personalInfo.email}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Nomor Telepon</label>
                <input
                  className={styles.formInput}
                  type="tel"
                  placeholder="+62 812 3456 7890"
                  value={personalInfo.phone}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>LinkedIn URL</label>
                <input
                  className={styles.formInput}
                  placeholder="linkedin.com/in/username atau https://..."
                  value={personalInfo.linkedin}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                />
                <div className={styles.formHelper}>https://linkedin.com/in/username</div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Website URL</label>
                <input
                  className={styles.formInput}
                  placeholder="yourwebsite.com atau https://your..."
                  value={personalInfo.website}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, website: e.target.value })}
                />
                <div className={styles.formHelper}>Ketik tanpa https:// juga bisa, akan otomatis ditambahkan</div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Profil/Objektif</label>
              <div className={styles.richTextContainer}>
                <div className={styles.richTextToolbar}>
                  <div className={styles.richTextTools}>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', setSummary, summary)}><span className="material-symbols-outlined">format_bold</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', setSummary, summary)}><span className="material-symbols-outlined">format_italic</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', setSummary, summary)}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', setSummary, summary)}><span className="material-symbols-outlined">link</span></button>
                  </div>
                  <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('summary', { role: personalInfo.role || 'Professional', experience: experience }, setSummary)} disabled={generatingAI === 'summary'}>
                    <span className="material-symbols-outlined">{generatingAI === 'summary' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'summary' ? 'Membuat...' : 'Buat dengan AI'}
                  </button>
                </div>
                <textarea
                  className={styles.richTextarea}
                  placeholder="Ceritakan tentang diri Anda dan tujuan karir..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={4}
                />
              </div>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>Kembali</button>
                <button className={`${styles.btnNext} ${personalInfo.fullName ? styles.btnNextActive : ''}`} disabled={!personalInfo.fullName} onClick={() => setStep(2)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        
        {/* Step 2: Pendidikan */}
        {step === 2 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Pendidikan</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan riwayat pendidikan Anda.</p>
            </div>

            {education.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>Belum ada data pendidikan</p>
                <button className={styles.btnBlue} onClick={openEduSelect}>+ Tambah Pendidikan</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {education.map(edu => (
                  <div key={edu.id} className={styles.entryCard} onClick={() => openEduForm(edu)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{edu.institution}</div>
                        <div>{edu.degree}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteEducation(edu.id); }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openEduSelect}>+ Tambah Pendidikan</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(1)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(3)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Pengalaman */}
        {step === 3 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Pengalaman Kerja</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan riwayat pengalaman kerja Anda.</p>
            </div>

            {experience.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>Belum ada data riwayat pekerjaan</p>
                <button className={styles.btnBlue} onClick={openExpSelect}>+ Tambah Riwayat Pekerjaan</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {experience.map(exp => (
                  <div key={exp.id} className={styles.entryCard} onClick={() => openExpForm(exp)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{exp.title} {exp.type === 'Magang' ? '(Magang)' : ''}</div>
                        <div>{exp.company} {exp.location ? ` - ${exp.location}` : ''}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteExperience(exp.id); }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openExpSelect}>+ Tambah Pengalaman</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(2)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(4)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Organisasi */}
        {step === 4 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Pengalaman Organisasi</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan riwayat organisasi yang relevan.</p>
            </div>

            {organizations.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>Belum ada data organisasi</p>
                <button className={styles.btnBlue} onClick={openOrgSelect}>+ Tambah Organisasi</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {organizations.map(org => (
                  <div key={org.id} className={styles.entryCard} onClick={() => openOrgForm(org)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{org.role}</div>
                        <div>{org.organization} {org.city ? ` - ${org.city}` : ''}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteOrganization(org.id); }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openOrgSelect}>+ Tambah Organisasi</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(3)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(5)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Sertifikasi */}
        {step === 5 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Sertifikasi</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan sertifikasi profesional yang relevan.</p>
            </div>

            {certifications.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>Belum ada data sertifikasi</p>
                <button className={styles.btnBlue} onClick={openCertSelect}>+ Tambah Sertifikasi</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {certifications.map(cert => (
                  <div key={cert.id} className={styles.entryCard} onClick={() => openCertForm(cert)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{cert.name}</div>
                        <div>{cert.issuer}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteCertification(cert.id); }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openCertSelect}>+ Tambah Sertifikasi</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(4)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(6)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Bahasa */}
        {step === 6 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Bahasa</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan bahasa yang Anda kuasai.</p>
            </div>

            {languages.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>Belum ada data bahasa</p>
                <button className={styles.btnBlue} onClick={openLangSelect}>+ Tambah Bahasa</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {languages.map((lang: any) => (
                  <div key={lang.id || lang.name} className={styles.entryCard} onClick={() => openLangForm(lang)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{lang.name}</div>
                        <div>{lang.fluency}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteLanguage(lang.id || lang.name); }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openLangSelect}>+ Tambah Bahasa</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(5)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(7)}>Berikutnya</button>
              </div>
            </div>
          </div>
        )}


        {/* Step 7: Lainnya */}
        {step === 7 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Lainnya</h2>
              <p className={styles.stepHeaderDesc}>Tambahkan bagian tambahan untuk melengkapi CV Anda.</p>
            </div>

            {/* Active sections */}
            {activeSections.includes('skills') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>⚡ Skills</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('skills')}>✕</button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: '#eff6ff', borderRadius: '8px', marginBottom: '1rem', border: '1.5px solid #bfdbfe' }}>
                  <input type="checkbox" id="showSkillLevel" checked={showSkillLevel} onChange={e => setShowSkillLevel(e.target.checked)} />
                  <label htmlFor="showSkillLevel" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Tampilkan level skill di preview</label>
                </div>

                {/* Soft Skills */}
                {skills.filter((s: any) => s.type === 'Soft Skill').length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>🧠 SOFT SKILLS</div>
                    <div className={styles.skillGrid}>
                      {skills.map((s: any, i: number) => s.type === 'Soft Skill' ? (
                        <div key={i} className={styles.skillPill} onClick={() => openSkillEdit(i)} style={{ cursor: 'pointer' }}>{s.name}<button className={styles.skillRemove} onClick={e => { e.stopPropagation(); setSkills(skills.filter((_: any, idx: number) => idx !== i)) }}>✕</button></div>
                      ) : null)}
                    </div>
                  </div>
                )}

                {/* Hard Skills */}
                {skills.filter((s: any) => s.type === 'Hard Skill').length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>💻 HARD SKILLS</div>
                    <div className={styles.skillGrid}>
                      {skills.map((s: any, i: number) => s.type === 'Hard Skill' ? (
                        <div key={i} className={styles.skillPill} onClick={() => openSkillEdit(i)} style={{ cursor: 'pointer' }}>{s.name}<button className={styles.skillRemove} onClick={e => { e.stopPropagation(); setSkills(skills.filter((_: any, idx: number) => idx !== i)) }}>✕</button></div>
                      ) : null)}
                    </div>
                  </div>
                )}

                {/* Software */}
                {skills.filter((s: any) => s.type === 'Software').length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>🖥️ SOFTWARE SKILLS</div>
                    <div className={styles.skillGrid}>
                      {skills.map((s: any, i: number) => s.type === 'Software' ? (
                        <div key={i} className={styles.skillPill} onClick={() => openSkillEdit(i)} style={{ cursor: 'pointer' }}>{s.name}<button className={styles.skillRemove} onClick={e => { e.stopPropagation(); setSkills(skills.filter((_: any, idx: number) => idx !== i)) }}>✕</button></div>
                      ) : null)}
                    </div>
                  </div>
                )}

                <button className={styles.btnDashedBlue} onClick={openSkillModal}>+ Tambah Banyak Skill</button>
              </div>
            )}

            {activeSections.includes('courses') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>📚 Kursus</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('courses')}>✕</button>
                </div>
                {courses.map(c => (
                  <div key={c.id} className={styles.entryCard} onClick={() => openCourseForm(c)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{c.name}</div><div>{c.organizer}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteCourse(c.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openCourseForm()}>+ Tambah Kursus</button>
              </div>
            )}

            {activeSections.includes('achievements') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>🏆 Prestasi</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('achievements')}>✕</button>
                </div>
                {achievements.map(a => (
                  <div key={a.id} className={styles.entryCard} onClick={() => openAchForm(a)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{a.name}</div><div>{a.organizer} — {a.level}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteAchievement(a.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openAchForm()}>+ Tambah Prestasi</button>
              </div>
            )}

            {activeSections.includes('socialMedia') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>📱 Media Sosial</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('socialMedia')}>✕</button>
                </div>
                {socialMedias.map(s => (
                  <div key={s.id} className={styles.entryCard} onClick={() => openSocialForm(s)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{s.platform}</div><div>@{s.username}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteSocialMedia(s.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openSocialForm()}>+ Tambah Media Sosial</button>
              </div>
            )}

            {activeSections.includes('extracurriculars') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>🎯 Ekskul</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('extracurriculars')}>✕</button>
                </div>
                {extracurriculars.map(e => (
                  <div key={e.id} className={styles.entryCard} onClick={() => openExtForm(e)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{e.name}</div><div>{e.role}</div></div>
                      <button className={styles.deleteBtn} onClick={ev => { ev.stopPropagation(); deleteExtracurricular(e.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openExtForm()}>+ Tambah Ekskul</button>
              </div>
            )}

            {activeSections.includes('hobbies') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>❤️ Hobi</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('hobbies')}>✕</button>
                </div>
                {hobbies.map(h => (
                  <div key={h.id} className={styles.entryCard} onClick={() => openHobbyForm(h)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{h.name}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteHobby(h.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openHobbyForm()}>+ Tambah Hobi</button>
              </div>
            )}

            {activeSections.includes('portfolios') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>💼 Portofolio</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('portfolios')}>✕</button>
                </div>
                {portfolios.map(p => (
                  <div key={p.id} className={styles.entryCard} onClick={() => openPortForm(p)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{p.name}</div><div>{p.url}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deletePortfolio(p.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openPortForm()}>+ Tambah Portofolio</button>
              </div>
            )}

            {activeSections.includes('custom') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>⚙️ Custom</div>
                  <button className={styles.deleteBtn} onClick={() => removeSection('custom')}>✕</button>
                </div>
                {customItems.map(c => (
                  <div key={c.id} className={styles.entryCard} onClick={() => openCustomForm(c)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{c.sectionTitle}</div><div>{c.content?.substring(0, 50)}...</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteCustomItem(c.id) }}>✕ Hapus</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openCustomForm()}>+ Tambah Custom</button>
              </div>
            )}

            {/* Add Section Button */}
            <div style={{ marginTop: '1.5rem' }}>
              <button className={styles.btnBlue} onClick={() => setSectionPickerOpen(true)} style={{ width: '100%' }}>+ Tambah Bagian</button>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(6)}>Kembali</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(8)}>Preview →</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 8: Preview & Download */}
        {step === 8 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Preview CV</h2>
              <p className={styles.stepHeaderDesc}>Review dan download CV Anda sebagai PDF.</p>
            </div>

            <div ref={previewRef} className={styles.cvPreview}>
              {/* Header */}
              <div className={styles.cvHeader}>
                <h1 className={styles.cvName}>{personalInfo.fullName ? personalInfo.fullName.toUpperCase() : 'NAMA ANDA'}</h1>
                <div className={styles.cvContactRow}>
                  {[
                    personalInfo.phone && <span key="phone">{personalInfo.phone}</span>,
                    personalInfo.email && <a key="email" href={`mailto:${personalInfo.email}`} className={styles.cvLink}>{personalInfo.email}</a>,
                    personalInfo.linkedin && (
                      <a key="linkedin" href={personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`} className={styles.cvLink} target="_blank" rel="noopener noreferrer">
                        {personalInfo.linkedin}
                      </a>
                    ),
                    personalInfo.website && (
                      <a key="website" href={personalInfo.website.startsWith('http') ? personalInfo.website : `https://${personalInfo.website}`} className={styles.cvLink} target="_blank" rel="noopener noreferrer">
                        {personalInfo.website}
                      </a>
                    ),
                  ].filter(Boolean).reduce((prev: React.ReactNode[], curr, i) => {
                    if (i > 0) prev.push(<span key={`sep-${i}`} className={styles.cvSep}> | </span>);
                    prev.push(curr);
                    return prev;
                  }, [] as React.ReactNode[])}
                </div>
                {personalInfo.location && (
                  <div className={styles.cvAddress}>{personalInfo.location}</div>
                )}
              </div>

              {/* Summary */}
              {summary && (
                <div className={styles.cvSection}>
                  <p className={styles.cvSummaryText}>{summary}</p>
                </div>
              )}

              {/* Pendidikan */}
              {education.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>PENDIDIKAN</h2>
                  {education.map(edu => (
                    <div key={edu.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{edu.institution}</span>
                        <span className={styles.cvEntryRight}>{edu.city || ''}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>
                          {edu.degree}{edu.gpa ? ` | IPK: ${edu.gpa}${edu.maxGpa ? '/' + edu.maxGpa : ''}` : ''}
                        </span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(edu.startDate)} — {edu.current ? 'Sekarang' : formatMonthYear(edu.endDate)}</span>
                      </div>
                      {edu.description && (
                        <ul className={styles.cvBulletList}>
                          {edu.description.split('\n').filter(Boolean).map((line, i) => (
                            <li key={i}>{line.replace(/^[-•]\s*/, '')}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Pengalaman Kerja */}
              {experience.filter(e => e.type !== 'Magang').length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>PENGALAMAN KERJA</h2>
                  {experience.filter(e => e.type !== 'Magang').map(exp => (
                    <div key={exp.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{exp.company}</span>
                        <span className={styles.cvEntryRight}>{exp.location || ''}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{exp.title}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(exp.startDate)} — {exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}</span>
                      </div>
                      {exp.description && (
                        <ul className={styles.cvBulletList}>
                          {exp.description.split('\n').filter(Boolean).map((line, i) => (
                            <li key={i}>{line.replace(/^[-•]\s*/, '')}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              {/* Pengalaman Magang */}
              {experience.filter(e => e.type === 'Magang').length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>PENGALAMAN MAGANG</h2>
                  {experience.filter(e => e.type === 'Magang').map(exp => (
                    <div key={exp.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{exp.company}</span>
                        <span className={styles.cvEntryRight}>{exp.location || ''}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{exp.title}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(exp.startDate)} — {exp.current ? 'Sekarang' : formatMonthYear(exp.endDate)}</span>
                      </div>
                      {exp.description && (
                        <ul className={styles.cvBulletList}>
                          {exp.description.split('\n').filter(Boolean).map((line, i) => (
                            <li key={i}>{line.replace(/^[-•]\s*/, '')}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Organisasi */}
              {organizations.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>ORGANISASI</h2>
                  {organizations.map(org => (
                    <div key={org.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{org.role}</span>
                        <span className={styles.cvEntryRight}>{org.city || ''}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{org.organization}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(org.startDate)} — {org.current ? 'Sekarang' : formatMonthYear(org.endDate)}</span>
                      </div>
                      {org.description && (
                        <ul className={styles.cvBulletList}>
                          {org.description.split('\n').filter(Boolean).map((line, i) => (
                            <li key={i}>{line.replace(/^[-•]\s*/, '')}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}


              {/* Sertifikasi */}
              {certifications.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>SERTIFIKASI</h2>
                  {certifications.map(cert => (
                    <div key={cert.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{cert.name}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(cert.date)}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{cert.issuer} {cert.credentialId ? ` | ID: ${cert.credentialId}` : ''}</span>
                        <span className={styles.cvEntryRight}></span>
                      </div>
                      {cert.url && (
                        <div className={styles.cvEntryRow} style={{ marginTop: '2px' }}>
                          <a href={cert.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic', textDecoration: 'none' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span> Certificate
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {/* Skills */}
              {skills.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>SKILL</h2>
                  {(['Soft Skill', 'Hard Skill', 'Software'] as const).map(type => {
                    const items = skills.filter((s: any) => s.type === type)
                    if (items.length === 0) return null
                    return (
                      <div key={type} className={styles.cvEntryRow} style={{ marginBottom: '2px' }}>
                        <span className={styles.cvEntryBold} style={{ minWidth: '90px' }}>{type}</span>
                        <span className={styles.cvText} style={{ flex: 1 }}>
                          {items.map((s: any) => showSkillLevel ? `${s.name} (${s.level}/5)` : s.name).join(', ')}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Kursus */}
              {courses.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>KURSUS & PELATIHAN</h2>
                  {courses.map(c => (
                    <div key={c.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{c.name}</span>
                        <span className={styles.cvEntryRight} style={{ fontWeight: 700 }}>{c.location || ''}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{c.organizer}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(c.startDate)} — {c.current ? 'Sekarang' : formatMonthYear(c.endDate)}</span>
                      </div>
                      {c.description && <div className={styles.cvText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{c.description}</div>}
                      {c.url && (
                        <div className={styles.cvEntryRow} style={{ marginTop: '2px' }}>
                          <a href={c.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic', textDecoration: 'none' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span> Certificate
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Prestasi */}
              {achievements.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>PRESTASI</h2>
                  {achievements.map(a => (
                    <div key={a.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{a.name}</span>
                        <span className={styles.cvEntryRight}>{a.year}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{a.organizer} — {a.level}</span>
                      </div>
                      {a.description && <div className={styles.cvText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{a.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Ekskul */}
              {extracurriculars.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>EKSTRAKURIKULER</h2>
                  {extracurriculars.map(e => (
                    <div key={e.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{e.name}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryItalic}>{e.role}</span>
                        <span className={styles.cvEntryRight}>{formatMonthYear(e.startDate)} — {e.current ? 'Sekarang' : formatMonthYear(e.endDate)}</span>
                      </div>
                      {e.description && <div className={styles.cvText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{e.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Hobi */}
              {hobbies.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>HOBI</h2>
                  <div className={styles.cvText}>{hobbies.map(h => h.name).join(', ')}</div>
                </div>
              )}

              {/* Media Sosial */}
              {socialMedias.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>MEDIA SOSIAL</h2>
                  {socialMedias.map(s => {
                    const icons: Record<string, string> = {
                      'LinkedIn': 'link',
                      'GitHub': 'terminal',
                      'Instagram': 'photo_camera',
                      'Twitter/X': 'share',
                      'YouTube': 'play_circle',
                      'Dribbble': 'palette',
                      'Behance': 'brush',
                      'Facebook': 'groups',
                      'TikTok': 'music_note',
                      'Medium': 'description',
                    }
                    return (
                      <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '24px', opacity: 0.7 }}>{icons[s.platform] || 'public'}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.2 }}>{s.platform}</div>
                          <div style={{ fontSize: '0.85rem', opacity: 0.8, fontWeight: 700 }}>{s.username}</div>
                        </div>
                        {s.url && (
                          <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: '#000', display: 'flex' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>open_in_new</span>
                          </a>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Portofolio */}
              {portfolios.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>PORTOFOLIO</h2>
                  {portfolios.map(p => (
                    <div key={p.id} className={styles.cvEntry}>
                      <div className={styles.cvEntryRow}>
                        <span className={styles.cvEntryBold}>{p.name}</span>
                      </div>
                      <div className={styles.cvEntryRow}>
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic' }}>
                          {p.url} <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span>
                        </a>
                      </div>
                      {p.description && <div className={styles.cvText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{p.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Custom */}
              {customItems.map(c => (
                <div key={c.id} className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>{(c.sectionTitle || '').toUpperCase()}</h2>
                  <div className={styles.cvText}>{c.content}</div>
                </div>
              ))}
              {languages.length > 0 && (
                <div className={styles.cvSection}>
                  <h2 className={styles.cvSectionTitle}>BAHASA</h2>
                  <div className={styles.cvText}>
                    {languages.map(l => `${l.name} (${l.fluency})`).join(', ')}
                  </div>
                </div>
              )}

            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem', flexWrap: 'wrap' }}>
                <button className={styles.btnBack} onClick={() => setStep(7)}>Kembali</button>
                <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
                  {saving ? '⏳ Menyimpan...' : '💾 Simpan CV'}
                </button>
                <button className={styles.btnDownload} onClick={handleDownloadDOCX}>
                  📝 Download DOCX
                </button>
                <button className={styles.btnDownload} onClick={handleDownloadPDF}>
                  📥 Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal State Management */}
        {eduModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Pendidikan</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>Gunakan Data Sebelumnya</h3>
                {profileData.education.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.education.map((edu, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setEducation([...education, { ...edu, id: crypto.randomUUID() }]); setEduModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{edu.institution}</div>
                        <div style={{ fontSize: '0.85rem' }}>{edu.degree}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    Belum ada riwayat data pendidikan yang Anda buat.
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>Buat Baru</h3>
                <button className={styles.btnDashedBlue} onClick={() => openEduForm()}>
                  + Buat Pendidikan Baru
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setEduModal(null)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={() => setEduModal(null)}>Konfirmasi</button>
              </div>
            </div>
          </div>
        )}

        {eduModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Buat Pendidikan Baru</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Jenjang Pendidikan</label>
                  <select className={styles.formInputSoft} value={eduForm.degreeLevel} onChange={e => setEduForm({...eduForm, degreeLevel: e.target.value})}>
                    <option value="">Pilih Jenjang</option>
                    <option value="SMA/SMK">SMA/SMK</option>
                    <option value="D3">D3</option>
                    <option value="D4">D4</option>
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="S3">S3</option>
                  </select>
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Program Studi</label>
                  <input className={styles.formInputSoft} placeholder="Teknik Informatika" value={eduForm.fieldOfStudy} onChange={e => setEduForm({...eduForm, fieldOfStudy: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Institusi</label>
                  <input className={styles.formInputSoft} placeholder="Universitas Indonesia" value={eduForm.institution} onChange={e => setEduForm({...eduForm, institution: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Kota</label>
                  <input className={styles.formInputSoft} placeholder="Jakarta" value={eduForm.city} onChange={e => setEduForm({...eduForm, city: e.target.value})} />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Tanggal Mulai</label>
                    <input type="month" className={styles.formInputSoft} value={eduForm.startDate} onChange={e => setEduForm({...eduForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Tanggal Selesai</label>
                    <input type="month" className={styles.formInputSoft} value={eduForm.endDate} disabled={eduForm.current} onChange={e => setEduForm({...eduForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="eduCurrent" checked={eduForm.current} onChange={e => setEduForm({...eduForm, current: e.target.checked})} />
                  <label htmlFor="eduCurrent">Masih bersekolah/kuliah di sini</label>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>IPK/Nilai</label>
                    <input className={styles.formInputSoft} placeholder="3.75" value={eduForm.gpa} onChange={e => setEduForm({...eduForm, gpa: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Skala Maksimal</label>
                    <input className={styles.formInputSoft} placeholder="4.00" value={eduForm.maxGpa} onChange={e => setEduForm({...eduForm, maxGpa: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer} style={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                    <div className={styles.richTextToolbar} style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('education_description', { degree: eduForm.degree, institution: eduForm.institution, gpa: eduForm.gpa }, val => setEduForm({...eduForm, description: val}))} disabled={generatingAI === 'education_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'education_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'education_description' ? 'Membuat...' : 'Buat dengan AI'}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder="IPK, prestasi, atau informasi tambahan..."
                      value={eduForm.description}
                      onChange={e => setEduForm({...eduForm, description: e.target.value})}
                      rows={3}
                      style={{ boxShadow: 'none', minHeight: '80px', fontWeight: 'normal', fontStyle: 'normal' }}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setEduModal('select')}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveEduForm}>Simpan</button>
              </div>
            </div>
          </div>
        )}

        {expModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Riwayat Pekerjaan</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>Gunakan Data Sebelumnya</h3>
                {profileData.experience.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.experience.map((exp, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setExperience([...experience, { ...exp, id: crypto.randomUUID() }]); setExpModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{exp.title}</div>
                        <div style={{ fontSize: '0.85rem' }}>{exp.company}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    Belum ada riwayat data pekerjaan yang Anda buat.
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>Buat Baru</h3>
                <button className={styles.btnDashedBlue} onClick={() => openExpForm()}>
                  + Buat Riwayat Pekerjaan Baru
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setExpModal(null)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={() => setExpModal(null)}>Konfirmasi</button>
              </div>
            </div>
          </div>
        )}

        {expModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Buat Riwayat Pekerjaan Baru</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Posisi</label>
                    <input className={styles.formInputSoft} placeholder="Cari atau ketik posisi" value={expForm.title} onChange={e => setExpForm({...expForm, title: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Perusahaan</label>
                    <input className={styles.formInputSoft} placeholder="Tech Corp" value={expForm.company} onChange={e => setExpForm({...expForm, company: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Kota</label>
                  <input className={styles.formInputSoft} placeholder="Jakarta" value={expForm.location} onChange={e => setExpForm({...expForm, location: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Status Karyawan</label>
                  <select className={styles.formInputSoft} value={expForm.type} onChange={e => setExpForm({...expForm, type: e.target.value})}>
                    <option value="Penuh Waktu">Penuh Waktu</option>
                    <option value="Kontrak">Kontrak</option>
                    <option value="Pekerja Lepas">Pekerja Lepas</option>
                    <option value="Magang">Magang</option>
                  </select>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Mulai</label>
                    <input type="month" className={styles.formInputSoft} value={expForm.startDate} onChange={e => setExpForm({...expForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Selesai</label>
                    <input type="month" className={styles.formInputSoft} value={expForm.endDate} disabled={expForm.current} onChange={e => setExpForm({...expForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="expCurrent" checked={expForm.current} onChange={e => setExpForm({...expForm, current: e.target.checked})} />
                  <label htmlFor="expCurrent">Masih bekerja di sini</label>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('experience_description', { title: expForm.title, company: expForm.company }, val => setExpForm({...expForm, description: val}))} disabled={generatingAI === 'experience_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'experience_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'experience_description' ? 'Membuat...' : 'Buat dengan AI'}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder="Jelaskan tanggung jawab dan pencapaian Anda..."
                      value={expForm.description || ''}
                      onChange={e => setExpForm({...expForm, description: e.target.value})}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setExpModal('select')}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveExpForm}>Simpan</button>
              </div>
            </div>
          </div>
        )}


        {orgModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Organisasi</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>Gunakan Data Sebelumnya</h3>
                {profileData.organizations.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.organizations.map((org, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setOrganizations([...organizations, { ...org, id: crypto.randomUUID() }]); setOrgModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{org.role}</div>
                        <div style={{ fontSize: '0.85rem' }}>{org.organization}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    Belum ada riwayat data organisasi yang Anda buat.
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>Buat Baru</h3>
                <button className={styles.btnDashedBlue} onClick={() => openOrgForm()}>
                  + Buat Organisasi Baru
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setOrgModal(null)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={() => setOrgModal(null)}>Konfirmasi</button>
              </div>
            </div>
          </div>
        )}

        {orgModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Buat Organisasi Baru</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Jabatan</label>
                    <input className={styles.formInputSoft} placeholder="Ketua" value={orgForm.role || ''} onChange={e => setOrgForm({...orgForm, role: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Nama Organisasi</label>
                    <input className={styles.formInputSoft} placeholder="Himpunan Mahasiswa" value={orgForm.organization || ''} onChange={e => setOrgForm({...orgForm, organization: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Tanggal Mulai</label>
                    <input type="month" className={styles.formInputSoft} value={orgForm.startDate || ''} onChange={e => setOrgForm({...orgForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Tanggal Selesai</label>
                    <input type="month" className={styles.formInputSoft} value={orgForm.endDate || ''} disabled={orgForm.current} onChange={e => setOrgForm({...orgForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="orgCurrent" checked={!!orgForm.current} onChange={e => setOrgForm({...orgForm, current: e.target.checked})} />
                  <label htmlFor="orgCurrent">Masih aktif di organisasi ini</label>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Kota</label>
                  <input className={styles.formInputSoft} placeholder="Bandung" value={orgForm.city || ''} onChange={e => setOrgForm({...orgForm, city: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer} style={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                    <div className={styles.richTextToolbar} style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('organization_description', { role: orgForm.role, organization: orgForm.organization }, val => setOrgForm({...orgForm, description: val}))} disabled={generatingAI === 'organization_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'organization_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'organization_description' ? 'Membuat...' : 'Buat dengan AI'}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder="Deskripsi tanggung jawab dan prestasi dalam organisasi..."
                      value={orgForm.description || ''}
                      onChange={e => setOrgForm({...orgForm, description: e.target.value})}
                      rows={3}
                      style={{ boxShadow: 'none', minHeight: '80px', fontWeight: 'normal', fontStyle: 'normal' }}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setOrgModal('select')}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveOrgForm}>Simpan</button>
              </div>
            </div>
          </div>
        )}

        {certModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Sertifikasi</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>Gunakan Data Sebelumnya</h3>
                {profileData.certifications.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.certifications.map((cert, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setCertifications([...certifications, { ...cert, id: crypto.randomUUID() }]); setCertModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{cert.name}</div>
                        <div style={{ fontSize: '0.85rem' }}>{cert.issuer}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    Belum ada riwayat data sertifikasi yang Anda buat.
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>Buat Baru</h3>
                <button className={styles.btnDashedBlue} onClick={() => openCertForm()}>
                  + Buat Sertifikasi Baru
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setCertModal(null)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={() => setCertModal(null)}>Konfirmasi</button>
              </div>
            </div>
          </div>
        )}

        {certModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Buat Sertifikasi Baru</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Nama Sertifikasi</label>
                  <input className={styles.formInputSoft} placeholder="AWS Certified Solutions Architect" value={certForm.name || ''} onChange={e => setCertForm({...certForm, name: e.target.value})} />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Penerbit</label>
                  <input className={styles.formInputSoft} placeholder="Amazon Web Services" value={certForm.issuer || ''} onChange={e => setCertForm({...certForm, issuer: e.target.value})} />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Tanggal Terbit</label>
                    <input type="month" className={styles.formInputSoft} value={certForm.date || ''} onChange={e => setCertForm({...certForm, date: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>Nomor Sertifikat</label>
                    <input className={styles.formInputSoft} placeholder="ABC123456" value={certForm.credentialId || ''} onChange={e => setCertForm({...certForm, credentialId: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>URL Verifikasi</label>
                  <input className={styles.formInputSoft} placeholder="https://verify.example.com/cert/123" value={certForm.url || ''} onChange={e => setCertForm({...certForm, url: e.target.value})} />
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setCertModal('select')}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveCertForm}>Simpan</button>
              </div>
            </div>
          </div>
        )}

        {langModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Bahasa</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>Gunakan Data Sebelumnya</h3>
                {profileData.languages.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.languages.map((lang, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setLanguages([...languages, { ...lang, id: crypto.randomUUID() }]); setLangModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{lang.name}</div>
                        <div style={{ fontSize: '0.85rem' }}>{lang.fluency}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    Belum ada riwayat data bahasa yang Anda buat.
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>Buat Baru</h3>
                <button className={styles.btnDashedBlue} onClick={() => openLangForm()}>
                  + Buat Bahasa Baru
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setLangModal(null)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={() => setLangModal(null)}>Konfirmasi</button>
              </div>
            </div>
          </div>
        )}

        {langModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Buat Bahasa Baru</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Nama Bahasa</label>
                  <input className={styles.formInputSoft} placeholder="English" value={langForm.name || ''} onChange={e => setLangForm({...langForm, name: e.target.value})} />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Tingkat Kemahiran</label>
                  <select className={styles.formInputSoft} value={langForm.fluency || ''} onChange={e => setLangForm({...langForm, fluency: e.target.value})}>
                    <option value="">Pilih Tingkat</option>
                    <option value="Pemula">Pemula</option>
                    <option value="Dasar">Dasar</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Menengah Atas">Menengah Atas</option>
                    <option value="Mahir">Mahir</option>
                    <option value="Fasih">Fasih</option>
                    <option value="Penutur Asli">Penutur Asli</option>
                  </select>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setLangModal('select')}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveLangForm}>Simpan</button>
              </div>
            </div>
          </div>
        )}

        {/* Section Picker Modal */}
        {sectionPickerOpen && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>Pilih Bagian untuk Ditambahkan</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {[
                    { key: 'skills', icon: '⚡', title: 'Skills', desc: 'Soft skill, hard skill, dan software' },
                    { key: 'courses', icon: '📚', title: 'Kursus', desc: 'Sertakan kursus, bootcamp, atau pelatihan' },
                    { key: 'achievements', icon: '🏆', title: 'Prestasi', desc: 'Prestasi atau penghargaan yang pernah diraih' },
                    { key: 'socialMedia', icon: '📱', title: 'Media Sosial', desc: 'Akun media sosial profesional seperti LinkedIn, GitHub' },
                    { key: 'extracurriculars', icon: '🎯', title: 'Ekskul', desc: 'Kegiatan ekstrakurikuler yang pernah diikuti' },
                    { key: 'hobbies', icon: '❤️', title: 'Hobi', desc: 'Hobi atau minat pribadi yang relevan' },
                    { key: 'portfolios', icon: '💼', title: 'Portofolio', desc: 'Link portofolio atau karya yang dapat diakses online' },
                    { key: 'custom', icon: '⚙️', title: 'Custom', desc: 'Buat bagian khusus sesuai kebutuhan CV Anda' },
                  ].map(item => (
                    <button key={item.key} onClick={() => addSection(item.key)} disabled={activeSections.includes(item.key)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #e5e7eb', borderRadius: '12px', background: activeSections.includes(item.key) ? '#f3f4f6' : '#fff', cursor: activeSections.includes(item.key) ? 'not-allowed' : 'pointer', textAlign: 'left', opacity: activeSections.includes(item.key) ? 0.5 : 1 }}>
                      <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.title}</div>
                        <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '2px' }}>{item.desc}</div>
                      </div>
                      <span style={{ fontSize: '1.2rem', color: '#3b82f6' }}>+</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setSectionPickerOpen(false)}>Batal</button>
              </div>
            </div>
          </div>
        )}

        {/* Skill Picker Modal */}
        {skillModalOpen && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel} style={{ maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
              <div className={styles.modalHeaderSoft} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className={styles.modalHeaderTitleSoft}>Tambah Banyak Skill</h2>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>Pilih dari daftar atau ketik skill sendiri</p>
                </div>
                <button onClick={() => setSkillModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
              </div>
              <div className={styles.modalBodySoft} style={{ flex: 1, overflow: 'auto' }}>
                <div style={{ fontSize: '0.85rem', color: '#3b82f6', fontWeight: 700, marginBottom: '0.5rem' }}>Pilih Jenis Skill</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  {(['soft', 'hard', 'software'] as const).map(tab => (
                    <button key={tab} onClick={() => setSkillTab(tab)}
                      style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', border: skillTab === tab ? '2px solid #3b82f6' : '1.5px solid #e5e7eb', background: skillTab === tab ? '#eff6ff' : '#fff', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', color: skillTab === tab ? '#3b82f6' : '#374151' }}>
                      {tab === 'soft' ? '🧠 Soft Skill' : tab === 'hard' ? '💻 Hard Skill' : '🖥️ Software'}
                    </button>
                  ))}
                </div>
                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>🔍</span>
                  <input className={styles.formInputSoft} placeholder="Ketik nama skill..." value={skillSearch} onChange={e => setSkillSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
                </div>
                <div style={{ fontSize: '0.85rem', color: '#3b82f6', fontWeight: 700, marginBottom: '0.5rem' }}>Pilih dari Daftar ({getFilteredSkills().length} skill)</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: '300px', overflow: 'auto' }}>
                  {getFilteredSkills().map(skill => (
                    <button key={skill} onClick={() => toggleSkillInModal(skill)}
                      style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: selectedSkillsInModal.includes(skill) ? '2px solid #3b82f6' : '1.5px solid #e5e7eb', background: selectedSkillsInModal.includes(skill) ? '#eff6ff' : '#fff', fontSize: '0.85rem', cursor: 'pointer', fontWeight: selectedSkillsInModal.includes(skill) ? 700 : 400, color: selectedSkillsInModal.includes(skill) ? '#3b82f6' : '#374151' }}>
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setSkillModalOpen(false)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={confirmSkillModal}>+ Tambah</button>
              </div>
            </div>
          </div>
        )}

        {/* Skill Edit Modal */}
        {skillEditModal && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Edit Skills</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Jenis Skill <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className={styles.formInputSoft} value={skillEditForm.type} onChange={e => setSkillEditForm({...skillEditForm, type: e.target.value})}>
                    <option value="Soft Skill">Soft Skill</option>
                    <option value="Hard Skill">Hard Skill</option>
                    <option value="Software">Software</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Nama Skill <span style={{ color: '#ef4444' }}>*</span></label>
                  <input className={styles.formInputSoft} placeholder="Adaptasi" value={skillEditForm.name} onChange={e => setSkillEditForm({...skillEditForm, name: e.target.value})} list="skillSuggestions" />
                  <datalist id="skillSuggestions">
                    {(skillEditForm.type === 'Soft Skill' ? SOFT_SKILLS : skillEditForm.type === 'Hard Skill' ? HARD_SKILLS : SOFTWARE_SKILLS).map(s => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>Level Keahlian (1–5)</label>
                  <div style={{ position: 'relative', padding: '0.5rem 0 2rem 0' }}>
                    <input type="range" min={1} max={5} step={1} value={skillEditForm.level} onChange={e => setSkillEditForm({...skillEditForm, level: parseInt(e.target.value)})}
                      style={{ width: '100%', height: '6px', accentColor: '#3b82f6', cursor: 'pointer' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      {LEVEL_LABELS.slice(1).map((label, i) => (
                        <span key={i} style={{ fontSize: '0.75rem', fontWeight: skillEditForm.level === i + 1 ? 700 : 400, color: skillEditForm.level === i + 1 ? '#3b82f6' : '#9ca3af', textAlign: 'center', flex: 1 }}>{label}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setSkillEditModal(false)}>Batal</button>
                <button className={styles.btnConfirmSoft} onClick={saveSkillEdit}>{editingSkillIdx !== null ? 'Update' : 'Tambah'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Course Modal */}
        {courseModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Kursus Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Nama Kursus/Pelatihan</label><input className={styles.formInputSoft} placeholder="Full Stack Web Development" value={courseForm.name || ''} onChange={e => setCourseForm({...courseForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Penyelenggara</label><input className={styles.formInputSoft} placeholder="Binar Academy" value={courseForm.organizer || ''} onChange={e => setCourseForm({...courseForm, organizer: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tanggal Mulai</label><input type="month" className={styles.formInputSoft} value={courseForm.startDate || ''} onChange={e => setCourseForm({...courseForm, startDate: e.target.value})} /></div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tanggal Selesai</label><input type="month" className={styles.formInputSoft} value={courseForm.endDate || ''} disabled={!!courseForm.current} onChange={e => setCourseForm({...courseForm, endDate: e.target.value})} /></div>
                </div>
                <div className={styles.checkboxContainer}><input type="checkbox" id="courseCurrent" checked={!!courseForm.current} onChange={e => setCourseForm({...courseForm, current: e.target.checked})} /><label htmlFor="courseCurrent">Masih mengikuti kursus ini</label></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Lokasi</label><input className={styles.formInputSoft} placeholder="Jakarta / Online" value={courseForm.location || ''} onChange={e => setCourseForm({...courseForm, location: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Link Kursus</label><input className={styles.formInputSoft} placeholder="https://example.com/course" value={courseForm.url || ''} onChange={e => setCourseForm({...courseForm, url: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder="Topik yang dipelajari, skill yang didapat..." value={courseForm.description || ''} onChange={e => setCourseForm({...courseForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setCourseModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveCourseForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Achievement Modal */}
        {achievementModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Prestasi Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Nama Prestasi</label><input className={styles.formInputSoft} placeholder="Employee of the Year 2023" value={achForm.name || ''} onChange={e => setAchForm({...achForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Penyelenggara</label><input className={styles.formInputSoft} placeholder="PT Teknologi Digital Indonesia" value={achForm.organizer || ''} onChange={e => setAchForm({...achForm, organizer: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tingkat</label>
                    <select className={styles.formInputSoft} value={achForm.level || ''} onChange={e => setAchForm({...achForm, level: e.target.value})}>
                      <option value="">Pilih Tingkat</option><option value="Internasional">Internasional</option><option value="Nasional">Nasional</option><option value="Regional">Regional</option><option value="Lokal">Lokal</option><option value="Kampus">Kampus</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tahun</label><input className={styles.formInputSoft} placeholder="2023" value={achForm.year || ''} onChange={e => setAchForm({...achForm, year: e.target.value})} /></div>
                </div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder="Deskripsi prestasi dan pencapaian..." value={achForm.description || ''} onChange={e => setAchForm({...achForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setAchievementModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveAchForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Social Media Modal */}
        {socialModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Media Sosial Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Platform *</label>
                  <select className={styles.formInputSoft} value={socialForm.platform || ''} onChange={e => updateSocialForm({ platform: e.target.value })}>
                    <option value="">Pilih Platform</option><option>LinkedIn</option><option>GitHub</option><option>Instagram</option><option>Twitter/X</option><option>YouTube</option><option>Dribbble</option><option>Behance</option><option>Facebook</option><option>TikTok</option><option>Medium</option>
                  </select>
                </div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Username *</label><input className={styles.formInputSoft} placeholder="johndoe" value={socialForm.username || ''} onChange={e => updateSocialForm({ username: e.target.value })} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>URL (Otomatis)</label><input className={styles.formInputSoft} value={socialForm.url || ''} readOnly style={{ background: '#f9fafb', color: '#6b7280' }} /></div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setSocialModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveSocialForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Hobby Modal */}
        {hobbyModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Hobi Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Nama Hobi</label><input className={styles.formInputSoft} placeholder="Photography" value={hobbyForm.name || ''} onChange={e => setHobbyForm({...hobbyForm, name: e.target.value})} /></div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setHobbyModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveHobbyForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Extracurricular Modal */}
        {extModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Ekskul Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Nama Kegiatan</label><input className={styles.formInputSoft} placeholder="Paduan Suara" value={extForm.name || ''} onChange={e => setExtForm({...extForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Jabatan/Peran</label><input className={styles.formInputSoft} placeholder="Anggota" value={extForm.role || ''} onChange={e => setExtForm({...extForm, role: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tanggal Mulai</label><input type="month" className={styles.formInputSoft} value={extForm.startDate || ''} onChange={e => setExtForm({...extForm, startDate: e.target.value})} /></div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>Tanggal Selesai</label><input type="month" className={styles.formInputSoft} value={extForm.endDate || ''} disabled={!!extForm.current} onChange={e => setExtForm({...extForm, endDate: e.target.value})} /></div>
                </div>
                <div className={styles.checkboxContainer}><input type="checkbox" id="extCurrent" checked={!!extForm.current} onChange={e => setExtForm({...extForm, current: e.target.checked})} /><label htmlFor="extCurrent">Masih aktif</label></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder="Deskripsi kegiatan..." value={extForm.description || ''} onChange={e => setExtForm({...extForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setExtModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveExtForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Portfolio Modal */}
        {portfolioModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Portofolio Baru</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Nama Karya</label><input className={styles.formInputSoft} placeholder="Website E-commerce" value={portForm.name || ''} onChange={e => setPortForm({...portForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Link URL</label><input className={styles.formInputSoft} placeholder="https://github.com/user/project" value={portForm.url || ''} onChange={e => setPortForm({...portForm, url: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Deskripsi</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder="Deskripsi karya..." value={portForm.description || ''} onChange={e => setPortForm({...portForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setPortfolioModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={savePortForm}>Simpan</button></div>
            </div>
          </div>
        )}

        {/* Custom Section Modal */}
        {customModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>Buat Bagian Custom</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Judul Seksi</label><input className={styles.formInputSoft} placeholder="Proyek Riset" value={customForm.sectionTitle || ''} onChange={e => setCustomForm({...customForm, sectionTitle: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>Isi Konten</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder="Isi konten untuk seksi ini..." value={customForm.content || ''} onChange={e => setCustomForm({...customForm, content: e.target.value})} rows={4} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setCustomModal(null)}>Batal</button><button className={styles.btnConfirmSoft} onClick={saveCustomForm}>Simpan</button></div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}