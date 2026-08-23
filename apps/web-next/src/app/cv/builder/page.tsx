'use client'

import React, { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './builder.module.css'
import { fetchApi, fetchApiBlob } from '@/lib/fetch-api'
import { SOFT_SKILLS, HARD_SKILLS, SOFTWARE_SKILLS } from './skills-data'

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
  const [preparedPdf, setPreparedPdf] = useState<{ key: string; url: string; filename: string } | null>(null)
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'preparing' | 'ready' | 'error'>('idle')
  const [pdfRetryToken, setPdfRetryToken] = useState(0)
  const preparedPdfRef = useRef<{ key: string; url: string; filename: string } | null>(null)
  const pdfRequestRef = useRef(0)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)
  const [generatingAI, setGeneratingAI] = useState<string | null>(null)
  const [cvLanguage, setCvLanguage] = useState<'id' | 'en'>('id')
  const t = (id: string, en: string) => (cvLanguage === 'id' ? id : en)

  const STEPS = [
    { id: 1, title: t('Info Pribadi', 'Personal Info'), icon: 'person' },
    { id: 2, title: t('Pendidikan', 'Education'), icon: 'school' },
    { id: 3, title: t('Pengalaman', 'Experience'), icon: 'work' },
    { id: 4, title: t('Organisasi', 'Organizations'), icon: 'group' },
    { id: 5, title: t('Sertifikasi', 'Certifications'), icon: 'workspace_premium' },
    { id: 6, title: t('Bahasa', 'Languages'), icon: 'language' },
    { id: 7, title: t('Lainnya', 'Others'), icon: 'star' },
    { id: 8, title: 'Preview', icon: 'visibility' },
  ]
  const EDUCATION_LEVEL_OPTIONS = [
    { value: 'sma-smk', id: 'SMA/SMK', en: 'High School' },
    { value: 'd3', id: 'D3', en: 'Diploma 3' },
    { value: 'd4', id: 'D4', en: 'Diploma 4' },
    { value: 's1', id: 'S1', en: "Bachelor's Degree" },
    { value: 's2', id: 'S2', en: "Master's Degree" },
    { value: 's3', id: 'S3', en: 'Doctorate (Ph.D)' },
  ]
  const EMPLOYMENT_TYPE_OPTIONS = [
    { value: 'Penuh Waktu', id: 'Penuh Waktu', en: 'Full-time' },
    { value: 'Kontrak', id: 'Kontrak', en: 'Contract' },
    { value: 'Pekerja Lepas', id: 'Pekerja Lepas', en: 'Freelance' },
    { value: 'Magang', id: 'Magang', en: 'Internship' },
  ]
  const LANGUAGE_FLUENCY_OPTIONS = [
    { value: 'beginner', id: 'Pemula', en: 'Beginner' },
    { value: 'basic', id: 'Dasar', en: 'Basic' },
    { value: 'intermediate', id: 'Menengah', en: 'Intermediate' },
    { value: 'upper-intermediate', id: 'Menengah Atas', en: 'Upper Intermediate' },
    { value: 'advanced', id: 'Mahir', en: 'Advanced' },
    { value: 'fluent', id: 'Fasih', en: 'Fluent' },
    { value: 'native', id: 'Penutur Asli', en: 'Native' },
  ]
  const ACHIEVEMENT_LEVEL_OPTIONS = [
    { value: 'Internasional', id: 'Internasional', en: 'International' },
    { value: 'Nasional', id: 'Nasional', en: 'National' },
    { value: 'Regional', id: 'Regional', en: 'Regional' },
    { value: 'Lokal', id: 'Lokal', en: 'Local' },
    { value: 'Kampus', id: 'Kampus', en: 'Campus' },
  ]
  const LEVEL_LABELS = cvLanguage === 'id'
    ? ['', 'Pemula', 'Dasar', 'Menengah', 'Mahir', 'Ahli']
    : ['', 'Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert']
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

  function normalizeDegreeLevel(value?: string) {
    const normalized = (value || '').trim()
    const map: Record<string, string> = {
      'SMA/SMK': 'sma-smk',
      'High School': 'sma-smk',
      'D3': 'd3',
      'Diploma 3': 'd3',
      'D4': 'd4',
      'Diploma 4': 'd4',
      'S1': 's1',
      "Bachelor's Degree": 's1',
      'S2': 's2',
      "Master's Degree": 's2',
      'S3': 's3',
      'Doctorate (Ph.D)': 's3',
    }
    return map[normalized] || normalized
  }

  function getDegreeLevelLabel(value?: string) {
    const normalized = normalizeDegreeLevel(value)
    const option = EDUCATION_LEVEL_OPTIONS.find(item => item.value === normalized)
    return option ? t(option.id, option.en) : (value || '')
  }

  function normalizeEmploymentType(value?: string) {
    const map: Record<string, string> = {
      'Full-time': 'Penuh Waktu',
      'Contract': 'Kontrak',
      'Freelance': 'Pekerja Lepas',
      'Internship': 'Magang',
    }
    return map[value || ''] || value || 'Penuh Waktu'
  }

  function getEmploymentTypeLabel(value?: string) {
    const normalized = normalizeEmploymentType(value)
    const option = EMPLOYMENT_TYPE_OPTIONS.find(item => item.value === normalized)
    return option ? t(option.id, option.en) : normalized
  }

  function isInternshipExperience(exp: Experience) {
    return normalizeEmploymentType(exp.type) === 'Magang'
  }

  function normalizeFluency(value?: string) {
    const normalized = (value || '').trim()
    const option = LANGUAGE_FLUENCY_OPTIONS.find(item =>
      item.value === normalized || item.id === normalized || item.en === normalized
    )
    return option?.value || normalized
  }

  function getFluencyLabel(value?: string) {
    const normalized = normalizeFluency(value)
    const option = LANGUAGE_FLUENCY_OPTIONS.find(item => item.value === normalized)
    return option ? t(option.id, option.en) : (value || '')
  }

  function getAchievementLevelLabel(value?: string) {
    const option = ACHIEVEMENT_LEVEL_OPTIONS.find(item => item.value === value || item.id === value || item.en === value)
    return option ? t(option.id, option.en) : (value || '')
  }

  function getSkillTypeLabel(type: string) {
    if (type === 'Soft Skill') return t('Soft Skill', 'Soft Skills')
    if (type === 'Hard Skill') return t('Hard Skill', 'Hard Skills')
    return 'Software'
  }

  function formatMonthYear(dateString: string) {
    if (!dateString) return ''
    const parts = dateString.split('-')
    if (parts.length < 2) return dateString
    const year = parts[0]
    const month = parts[1]
    if (!year || !month) return dateString
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleDateString(cvLanguage === 'id' ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' })
  }

  async function handleGenerateAI(section: string, contextObj: any, setter: (val: string) => void) {
    try {
      setGeneratingAI(section)
      const contextStr = typeof contextObj === 'string' ? contextObj : JSON.stringify(contextObj)
      const json = await fetchApi<{ content?: string }>('/api/cv/generate-content', {
        method: 'POST',
        body: JSON.stringify({ section, context: contextStr, language: cvLanguage })
      })
      if (json?.content) setter(json.content)
    } catch (err: any) {
      setErrorModal({ title: t('Gagal', 'Error'), message: err.message })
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
    if (type === 'bold') replacement = `**${selectedText || t('Teks Tebal', 'Bold Text')}**`
    if (type === 'italic') replacement = `*${selectedText || t('Teks Miring', 'Italic Text')}*`
    if (type === 'list') replacement = `\n• ${selectedText || t('Poin', 'Point')}`
    if (type === 'link') replacement = `[${selectedText || t('Teks Tautan', 'Link Text')}](https://)`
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
    if (!isOrgFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!orgForm.organization || !orgForm.role) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama organisasi dan peran wajib diisi.', 'Organization name and role are required.') })
      return
    }
    if (!orgForm.role?.trim() && !orgForm.organization?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya jabatan atau nama organisasi.', 'Please fill at least the role or organization name.') })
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
    if (!isCertFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!certForm.name || !certForm.issuer) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama sertifikasi dan penerbit wajib diisi.', 'Certification name and issuer are required.') })
      return
    }
    if (!certForm.name?.trim() && !certForm.issuer?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya nama sertifikasi atau penerbit.', 'Please fill at least the certification name or issuer.') })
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
      setLangForm({ ...lang, fluency: normalizeFluency(lang.fluency) })
    } else {
      setEditingLangId(null)
      setLangForm({ name: '', fluency: '' })
    }
    setLangModal('form')
  }
  function saveLangForm() {
    if (!isLangFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!langForm.name) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama bahasa wajib diisi.', 'Language name is required.') })
      return
    }
    if (!langForm.name?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi nama bahasa.', 'Please fill the language name.') })
      return
    }
    const finalLang = { ...langForm, fluency: getFluencyLabel(langForm.fluency), id: editingLangId || crypto.randomUUID() } as any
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
  // ponytail: heuristic regex autofill — ceiling: plain-text CVs only; upgrade to /api/cv/analyze extract for PDF/DOCX
  function autofillFromResume(text: string) {
    const clean = (s?: string) => (s || '').trim()
    const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]
    const phone = text.match(/(\+62|62|0)[\s-]?8[\d\s-]{7,13}/)?.[0]
    const linkedin = text.match(/(?:linkedin\.com\/in\/[\w-]+)/i)?.[0]
    const github = text.match(/(?:github\.com\/[\w-]+)/i)?.[0]
    setPersonalInfo(prev => ({
      ...prev,
      email: prev.email || clean(email),
      phone: prev.phone ? prev.phone : clean(phone).replace(/\s+/g, ''),
      linkedin: prev.linkedin || (linkedin ? `linkedin.com/in/${linkedin.split('/').pop()}` : ''),
      website: prev.website || clean(github),
    }))
    if (skills.length === 0) {
      const known = [...SOFT_SKILLS, ...HARD_SKILLS, ...SOFTWARE_SKILLS]
      const found = known.filter(k => new RegExp(`(^|[^\\p{L}])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'u').test(text)).slice(0, 20)
      if (found.length) {
        setSkills(found.map(name => ({ name, type: resolveSkillType(name), level: 3 })))
        setActiveSections(prev => prev.includes('skills') ? prev : [...prev, 'skills'])
      }
    }
  }
  function handleResumeFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => autofillFromResume(String(reader.result || ''))
    // PDF/DOCX/image are binary — text extraction garbles them. Read what we
    // can as text; for binary docs, try the server-extracted resume flow later.
    if (/\.(pdf|docx?|png|jpe?g)$/i.test(file.name)) {
      setErrorModal({
        title: t('Format Belum Didukung', 'Format Not Supported'),
        message: t(
          'Isi otomatis saat ini hanya membaca file teks (txt/md). Untuk PDF/DOCX, salin isinya ke kolom manual atau upload di fitur CV Analysis.',
          'Autofill currently reads text files (txt/md) only. For PDF/DOCX, paste the content manually or upload via CV Analysis.'
        ),
      })
      e.target.value = ''
      return
    }
    reader.readAsText(file)
    e.target.value = ''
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
    if (!isSkillEditFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!skillEditForm.name || !skillEditForm.type) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama keahlian dan jenis keahlian wajib diisi.', 'Skill name and skill type are required.') })
      return
    }
    if (!skillEditForm.name?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi nama keahlian.', 'Please fill the skill name.') })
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
    if (!isCourseFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!courseForm.name || !courseForm.organizer) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama kursus dan penyelenggara wajib diisi.', 'Course name and organizer are required.') })
      return
    }
    if (!courseForm.name?.trim() && !courseForm.organizer?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya nama kursus atau penyelenggara.', 'Please fill at least the course name or organizer.') })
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
    if (!isAchievementFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!achForm.name || !achForm.organizer) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama prestasi dan penyelenggara wajib diisi.', 'Achievement name and organizer are required.') })
      return
    }
    if (!achForm.name?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi nama prestasi.', 'Please fill the achievement name.') })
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
    if (!isSocialFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!socialForm.platform || !socialForm.username) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Platform dan username wajib diisi.', 'Platform and username are required.') })
      return
    }
    if (!socialForm.platform || !socialForm.username?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap pilih platform dan isi username.', 'Please select a platform and fill the username.') })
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
    if (!isHobbyFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!hobbyForm.name) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama hobi wajib diisi.', 'Hobby name is required.') })
      return
    }
    if (!hobbyForm.name?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi nama hobi.', 'Please fill the hobby name.') })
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
    if (!isExtracurricularFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!extForm.name || !extForm.role) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama ekstrakurikuler dan peran wajib diisi.', 'Extracurricular name and role are required.') })
      return
    }
    if (!extForm.name?.trim() && !extForm.role?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya nama kegiatan atau peran.', 'Please fill at least the activity name or role.') })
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
    if (!isPortfolioFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!portForm.name) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama portofolio wajib diisi.', 'Portfolio name is required.') })
      return
    }
    if (!portForm.name?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi nama portofolio.', 'Please fill the portfolio name.') })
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
    if (!isCustomFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!customForm.sectionTitle || !customForm.content) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Judul bagian dan isi konten wajib diisi.', 'Section title and content are required.') })
      return
    }
    if (!customForm.sectionTitle?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi judul bagian kustom.', 'Please fill the custom section title.') })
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
  function moveSection(type: string, dir: -1 | 1) {
    const i = activeSections.indexOf(type)
    const j = i + dir
    if (i < 0 || j < 0 || j >= activeSections.length) return
    const next = [...activeSections]
    next.splice(i, 1)
    next.splice(j, 0, type)
    setActiveSections(next)
  }
  const moveBtnStyle: React.CSSProperties = { border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.9rem', padding: '0 2px', color: '#374151' }
  function SectionControls({ type }: { type: string }) {
    const idx = activeSections.indexOf(type)
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <button type="button" style={moveBtnStyle} disabled={idx <= 0} onClick={() => moveSection(type, -1)} aria-label={t('Naikkan bagian', 'Move section up')}>↑</button>
        <button type="button" style={moveBtnStyle} disabled={idx < 0 || idx >= activeSections.length - 1} onClick={() => moveSection(type, 1)} aria-label={t('Turunkan bagian', 'Move section down')}>↓</button>
        <button className={styles.deleteBtn} onClick={() => removeSection(type)}>✕</button>
      </div>
    )
  }
  const [skills, setSkills] = useState<any[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [languages, setLanguages] = useState<{name: string, fluency: string}[]>([])

  const DRAFT_KEY = 'gaskarir.cv.builder.draft'

  // Autosave draft to localStorage (debounced 2s)
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const draft = {
          template, personalInfo, summary, experience, education, certifications, languages, showSkillLevel,
          organizations, courses, achievements, socialMedias, extracurriculars, hobbies, portfolios, customItems, cvLanguage,
        }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      } catch {}
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [template, personalInfo, summary, experience, education, certifications, languages, showSkillLevel, organizations, courses, achievements, socialMedias, extracurriculars, hobbies, portfolios, customItems, cvLanguage])

  // Restore draft on mount (before historical data load)
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const d = JSON.parse(raw)
      if (d.template) setTemplate(d.template)
      if (d.personalInfo) setPersonalInfo(d.personalInfo)
      if (typeof d.summary === 'string') setSummary(d.summary)
      if (Array.isArray(d.experience) && d.experience.length) setExperience(d.experience)
      if (Array.isArray(d.education) && d.education.length) setEducation(d.education)
      if (Array.isArray(d.certifications) && d.certifications.length) setCertifications(d.certifications)
      if (Array.isArray(d.languages) && d.languages.length) setLanguages(d.languages)
      if (typeof d.showSkillLevel === 'boolean') setShowSkillLevel(d.showSkillLevel)
      if (Array.isArray(d.organizations) && d.organizations.length) setOrganizations(d.organizations)
      if (Array.isArray(d.courses) && d.courses.length) setCourses(d.courses)
      if (Array.isArray(d.achievements) && d.achievements.length) setAchievements(d.achievements)
      if (Array.isArray(d.socialMedias) && d.socialMedias.length) setSocialMedias(d.socialMedias)
      if (Array.isArray(d.extracurriculars) && d.extracurriculars.length) setExtracurriculars(d.extracurriculars)
      if (Array.isArray(d.hobbies) && d.hobbies.length) setHobbies(d.hobbies)
      if (Array.isArray(d.portfolios) && d.portfolios.length) setPortfolios(d.portfolios)
      if (Array.isArray(d.customItems) && d.customItems.length) setCustomItems(d.customItems)
      if (d.cvLanguage) setCvLanguage(d.cvLanguage)
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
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
      setExpForm({ ...exp, type: normalizeEmploymentType(exp.type) })
    } else {
      setEditingExpId(null)
      setExpForm({
        type: 'Penuh Waktu', title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: ''
      })
    }
    setExpModal('form')
  }

  function saveExpForm() {
    if (!isExpFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!expForm.company || !expForm.title) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama perusahaan dan posisi wajib diisi.', 'Company name and title are required.') })
      return
    }
    if (!expForm.title?.trim() && !expForm.company?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya posisi atau nama perusahaan.', 'Please fill at least the title or company name.') })
      return
    }
    const finalExp = { ...expForm, type: normalizeEmploymentType(expForm.type), id: editingExpId || crypto.randomUUID() } as Experience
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
      setEduForm({ ...edu, degreeLevel: normalizeDegreeLevel(edu.degreeLevel) })
    } else {
      setEditingEduId(null)
      setEduForm({
        degreeLevel: '', fieldOfStudy: '', degree: '', institution: '', city: '', startDate: '', endDate: '', current: false, gpa: '', maxGpa: '', description: ''
      })
    }
    setEduModal('form')
  }

  function saveEduForm() {
    if (!isEduFormValid()) {
      showRequiredInputsError()
      return
    }
    if (!eduForm.institution || !eduForm.degreeLevel) {
      setErrorModal({ title: t('Gagal', 'Error'), message: t('Nama institusi dan jenjang pendidikan wajib diisi.', 'Institution name and education level are required.') })
      return
    }
    if (!eduForm.institution?.trim() && !eduForm.degreeLevel && !eduForm.fieldOfStudy?.trim()) {
      setErrorModal({ title: t('Data Tidak Lengkap', 'Incomplete Data'), message: t('Harap isi setidaknya nama institusi atau jenjang pendidikan.', 'Please fill at least the institution name or education level.') })
      return
    }
    const finalDegree = [getDegreeLevelLabel(eduForm.degreeLevel), eduForm.fieldOfStudy].filter(Boolean).join(' - ')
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

  function validateRequiredFields() {
    if (!hasRequiredValue(personalInfo.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) {
      setErrorModal({ title: t('Data Tidak Valid', 'Invalid Data'), message: t('Format email tidak valid.', 'Email format is invalid.') })
      return false
    }
    if (!hasRequiredValue(personalInfo.phone) || !/^[+]?[\d\s()-]{7,20}$/.test(personalInfo.phone)) {
      setErrorModal({ title: t('Data Tidak Valid', 'Invalid Data'), message: t('Nomor telepon tidak valid (7-20 digit).', 'Phone number is invalid (7-20 digits).') })
      return false
    }
    if (!isPersonalInfoValid()) {
      showRequiredInputsError()
      return false
    }
    // Date order checks
    const datePairs: Array<[string | undefined, string | undefined, boolean | undefined, string]> = [
      ...education.map(e => [e.startDate, e.endDate, e.current, t('Pendidikan', 'Education')] as [string | undefined, string | undefined, boolean | undefined, string]),
      ...experience.map(e => [e.startDate, e.endDate, e.current, t('Pengalaman', 'Experience')] as [string | undefined, string | undefined, boolean | undefined, string]),
      ...organizations.map(o => [o.startDate, o.endDate, o.current, t('Organisasi', 'Organization')] as [string | undefined, string | undefined, boolean | undefined, string]),
    ]
    for (const [start, end, current, label] of datePairs) {
      if (current || !start || !end) continue
      if (new Date(start) > new Date(end)) {
        setErrorModal({ title: t('Tanggal Tidak Valid', 'Invalid Dates'), message: t(`Tanggal mulai lebih akhir dari tanggal selesai di bagian ${label}.`, `Start date is after end date in ${label}.`) })
        return false
      }
    }
    return true
  }

  function getLocalizedLanguagesPayload() {
    return languages.map(lang => ({ ...lang, fluency: getFluencyLabel(lang.fluency) }))
  }

  function getLocalizedAchievementsPayload() {
    return achievements.map(item => ({ ...item, level: getAchievementLevelLabel(item.level) }))
  }

  function getNormalizedExperiencePayload() {
    return experience.map(exp => ({ ...exp, type: normalizeEmploymentType(exp.type) }))
  }

  function getCvExportPayload() {
    return {
      template,
      personalInfo,
      summary,
      experience: getNormalizedExperiencePayload(),
      education,
      skills,
      showSkillLevel,
      certifications,
      custom_sections: { languages: getLocalizedLanguagesPayload(), organizations, courses, achievements: getLocalizedAchievementsPayload(), socialMedias, extracurriculars, hobbies, portfolios, customItems },
      language: cvLanguage,
    }
  }

  function getPdfCacheKey() {
    return JSON.stringify(getCvExportPayload())
  }

  function getPdfFileName() {
    return `${personalInfo.fullName?.trim() || 'CV'}.pdf`
  }

  function downloadBlobUrl(url: string, filename: string) {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  function clearPreparedPdf() {
    if (preparedPdfRef.current) {
      window.URL.revokeObjectURL(preparedPdfRef.current.url)
      preparedPdfRef.current = null
    }
    setPreparedPdf(null)
  }

  function hasRequiredValue(value: unknown) {
    return String(value ?? '').trim().length > 0
  }

  function showRequiredInputsError() {
    setErrorModal({
      title: t('Data Tidak Lengkap', 'Incomplete Data'),
      message: t('Semua input wajib diisi.', 'All inputs are required.'),
    })
  }

  function isEndDateValid(current: boolean | undefined, endDate: unknown) {
    return !!current || hasRequiredValue(endDate)
  }

  function isPersonalInfoValid() {
    return hasRequiredValue(personalInfo.firstName) &&
      hasRequiredValue(personalInfo.lastName) &&
      hasRequiredValue(personalInfo.location) &&
      hasRequiredValue(personalInfo.email) &&
      hasRequiredValue(personalInfo.phone) &&
      hasRequiredValue(personalInfo.linkedin) &&
      hasRequiredValue(summary)
  }

  function isEduFormValid() {
    return hasRequiredValue(eduForm.degreeLevel) &&
      hasRequiredValue(eduForm.fieldOfStudy) &&
      hasRequiredValue(eduForm.institution) &&
      hasRequiredValue(eduForm.city) &&
      hasRequiredValue(eduForm.startDate) &&
      isEndDateValid(eduForm.current, eduForm.endDate) &&
      hasRequiredValue(eduForm.gpa) &&
      hasRequiredValue(eduForm.maxGpa) &&
      hasRequiredValue(eduForm.description)
  }

  function isExpFormValid() {
    return hasRequiredValue(expForm.title) &&
      hasRequiredValue(expForm.company) &&
      hasRequiredValue(expForm.location) &&
      hasRequiredValue(expForm.type) &&
      hasRequiredValue(expForm.startDate) &&
      isEndDateValid(expForm.current, expForm.endDate) &&
      hasRequiredValue(expForm.description)
  }

  function isOrgFormValid() {
    return hasRequiredValue(orgForm.role) &&
      hasRequiredValue(orgForm.organization) &&
      hasRequiredValue(orgForm.startDate) &&
      isEndDateValid(orgForm.current, orgForm.endDate) &&
      hasRequiredValue(orgForm.city) &&
      hasRequiredValue(orgForm.description)
  }

  function isCertFormValid() {
    return hasRequiredValue(certForm.name) &&
      hasRequiredValue(certForm.issuer) &&
      hasRequiredValue(certForm.date) &&
      hasRequiredValue(certForm.credentialId) &&
      hasRequiredValue(certForm.url)
  }

  function isLangFormValid() {
    return hasRequiredValue(langForm.name) && hasRequiredValue(langForm.fluency)
  }

  function isSkillEditFormValid() {
    return hasRequiredValue(skillEditForm.name) && hasRequiredValue(skillEditForm.type)
  }

  function isCourseFormValid() {
    return hasRequiredValue(courseForm.name) &&
      hasRequiredValue(courseForm.organizer) &&
      hasRequiredValue(courseForm.startDate) &&
      isEndDateValid(courseForm.current, courseForm.endDate) &&
      hasRequiredValue(courseForm.location) &&
      hasRequiredValue(courseForm.url) &&
      hasRequiredValue(courseForm.description)
  }

  function isAchievementFormValid() {
    return hasRequiredValue(achForm.name) &&
      hasRequiredValue(achForm.organizer) &&
      hasRequiredValue(achForm.level) &&
      hasRequiredValue(achForm.year) &&
      hasRequiredValue(achForm.description)
  }

  function isSocialFormValid() {
    return hasRequiredValue(socialForm.platform) &&
      hasRequiredValue(socialForm.username) &&
      hasRequiredValue(socialForm.url)
  }

  function isHobbyFormValid() {
    return hasRequiredValue(hobbyForm.name)
  }

  function isExtracurricularFormValid() {
    return hasRequiredValue(extForm.name) &&
      hasRequiredValue(extForm.role) &&
      hasRequiredValue(extForm.startDate) &&
      isEndDateValid(extForm.current, extForm.endDate) &&
      hasRequiredValue(extForm.description)
  }

  function isPortfolioFormValid() {
    return hasRequiredValue(portForm.name) &&
      hasRequiredValue(portForm.url) &&
      hasRequiredValue(portForm.description)
  }

  function isCustomFormValid() {
    return hasRequiredValue(customForm.sectionTitle) && hasRequiredValue(customForm.content)
  }

  async function handleSave() {
    if (!validateRequiredFields()) return
    setSaving(true)
    try {
      await fetchApi('/api/cv/builds', {
        method: 'POST',
        body: JSON.stringify({
          title: personalInfo.fullName ? `CV - ${personalInfo.fullName}` : 'Untitled CV',
          template,
          personalInfo,
          summary,
          experience: getNormalizedExperiencePayload(),
          education,
          skills,
          showSkillLevel,
          certifications,
          custom_sections: { languages: getLocalizedLanguagesPayload(), organizations, courses, achievements: getLocalizedAchievementsPayload(), socialMedias, extracurriculars, hobbies, portfolios, customItems },
        }),
      })
      try { localStorage.removeItem(DRAFT_KEY) } catch {}
      // Saved — show success feedback
      setErrorModal({ title: t('Berhasil', 'Success'), message: t('CV berhasil disimpan ke riwayat Anda.', 'CV saved to your history.') })
    } catch (err: unknown) {
      setErrorModal({ title: t('Gagal', 'Error'), message: err instanceof Error ? err.message : t('Terjadi kesalahan tak terduga.', 'Unexpected error.') })
    } finally {
      setSaving(false)
    }
  }

  async function handleDownloadPDF() {
    if (!validateRequiredFields()) return

    const cacheKey = getPdfCacheKey()
    const currentPdf = preparedPdfRef.current
    if (currentPdf?.key === cacheKey) {
      downloadBlobUrl(currentPdf.url, currentPdf.filename)
      return
    }

    if (pdfStatus === 'error') {
      setPdfStatus('preparing')
      setPdfRetryToken(token => token + 1)
      return
    }

    setErrorModal({
      title: t('PDF Belum Siap', 'PDF Not Ready'),
      message: t('PDF sedang disiapkan otomatis. Tunggu beberapa detik lalu klik lagi.', 'Your PDF is being prepared automatically. Wait a few seconds, then click again.'),
    })
  }

  React.useEffect(() => {
    if (step !== 8) return

    if (!isPersonalInfoValid()) {
      clearPreparedPdf()
      setPdfStatus('idle')
      return
    }

    const cacheKey = getPdfCacheKey()
    if (preparedPdfRef.current?.key === cacheKey) {
      setPreparedPdf(preparedPdfRef.current)
      setPdfStatus('ready')
      return
    }

    clearPreparedPdf()
    setPdfStatus('preparing')

    const requestId = pdfRequestRef.current + 1
    pdfRequestRef.current = requestId
    const controller = new AbortController()
    const timeoutId = window.setTimeout(async () => {
      try {
        const blob = await fetchApiBlob('/api/cv/export/pdf', {
          method: 'POST',
          body: JSON.stringify(getCvExportPayload()),
          signal: controller.signal,
        })

        if (controller.signal.aborted || requestId !== pdfRequestRef.current) return

        const nextPdf = {
          key: cacheKey,
          url: window.URL.createObjectURL(blob),
          filename: getPdfFileName(),
        }

        if (preparedPdfRef.current) {
          window.URL.revokeObjectURL(preparedPdfRef.current.url)
        }
        preparedPdfRef.current = nextPdf
        setPreparedPdf(nextPdf)
        setPdfStatus('ready')
      } catch {
        if (controller.signal.aborted || requestId !== pdfRequestRef.current) return
        clearPreparedPdf()
        setPdfStatus('error')
      }
    }, 600)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  // PDF preparation is keyed by the explicit CV state dependencies below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, template, personalInfo, summary, experience, education, skills, showSkillLevel, certifications, languages, organizations, courses, achievements, socialMedias, extracurriculars, hobbies, portfolios, customItems, cvLanguage, pdfRetryToken])

  React.useEffect(() => {
    return () => {
      if (preparedPdfRef.current) {
        window.URL.revokeObjectURL(preparedPdfRef.current.url)
      }
    }
  }, [])

  const currentPdfKey = step === 8 && isPersonalInfoValid() ? getPdfCacheKey() : ''
  const isPdfReady = !!preparedPdf && preparedPdf.key === currentPdfKey && pdfStatus === 'ready'
  const isPdfPreparing = step === 8 && isPersonalInfoValid() && !isPdfReady && pdfStatus !== 'error'
  const pdfButtonLabel = isPdfReady
    ? 'Download PDF'
    : pdfStatus === 'error'
      ? t('Siapkan Ulang PDF', 'Prepare PDF Again')
      : t('Menyiapkan PDF...', 'Preparing PDF...')

  async function handleDownloadDOCX() {
    if (!validateRequiredFields()) return
    try {
      const blob = await fetchApiBlob('/api/cv/export/docx', {
        method: 'POST',
        body: JSON.stringify({
          template,
          personalInfo,
          summary,
          experience: getNormalizedExperiencePayload(),
          education,
          skills,
          showSkillLevel,
          certifications,
          custom_sections: { languages: getLocalizedLanguagesPayload(), organizations, courses, achievements: getLocalizedAchievementsPayload(), socialMedias, extracurriculars, hobbies, portfolios, customItems },
          language: cvLanguage,
        }),
      })

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${personalInfo.fullName || 'CV'}.docx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err: unknown) {
      console.error('DOCX generation failed:', err)
      setErrorModal({
        title: t('Gagal', 'Error'),
        message: err instanceof Error ? err.message : t('Gagal membuat DOCX. Pastikan file template sudah ada.', 'Failed to create DOCX. Make sure the template file exists.'),
      })
    }
  }

  const previewInner = (
    <>
              {/* Header */}
              <div className={styles.latexHeader}>
                <h1 className={styles.latexName}>{personalInfo.fullName ? personalInfo.fullName : t('Nama Anda', 'Your Name')}</h1>
                <div className={styles.latexContactRow}>
                  {[
                    personalInfo.phone && <span key="phone">{personalInfo.phone}</span>,
                    personalInfo.email && <a key="email" href={`mailto:${personalInfo.email}`} className={styles.latexLink}>{personalInfo.email}</a>,
                    personalInfo.linkedin && (
                      <a key="linkedin" href={personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`} className={styles.latexLink} target="_blank" rel="noopener noreferrer">
                        {personalInfo.linkedin.replace('https://', '').replace('http://', '').replace('www.', '')}
                      </a>
                    ),
                    personalInfo.website && (
                      <a key="website" href={personalInfo.website.startsWith('http') ? personalInfo.website : `https://${personalInfo.website}`} className={styles.latexLink} target="_blank" rel="noopener noreferrer">
                        {personalInfo.website.replace('https://', '').replace('http://', '').replace('www.', '')}
                      </a>
                    ),
                  ].filter(Boolean).reduce((prev: React.ReactNode[], curr, i) => {
                    if (i > 0) prev.push(<span key={`sep-${i}`} className={styles.latexSep}> | </span>);
                    prev.push(curr);
                    return prev;
                  }, [] as React.ReactNode[])}
                </div>
                {personalInfo.location && (
                  <div className={styles.latexAddress}>{personalInfo.location}</div>
                )}
              </div>

              {/* Summary */}
              {summary && (
                <div className={styles.latexSection}>
                  <p className={styles.latexSummaryText}>{summary}</p>
                </div>
              )}

              {/* Pendidikan */}
              {education.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'PENDIDIKAN' : 'EDUCATION'}</div>
                  {education.map(edu => (
                    <div key={edu.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{edu.institution}</span>
                        <span className={styles.latexItalic}>{edu.city || ''}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>
                          {edu.degree}{edu.gpa ? ` | ${t('IPK', 'GPA')}: ${edu.gpa}${edu.maxGpa ? '/' + edu.maxGpa : ''}` : ''}
                        </span>
                        <span className={styles.latexItalic}>{formatMonthYear(edu.startDate)} — {edu.current ? t('Sekarang', 'Present') : formatMonthYear(edu.endDate)}</span>
                      </div>
                      {edu.description && (
                        <ul className={styles.latexList}>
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
              {experience.filter(e => !isInternshipExperience(e)).length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'PENGALAMAN KERJA' : 'WORK EXPERIENCE'}</div>
                  {experience.filter(e => !isInternshipExperience(e)).map(exp => (
                    <div key={exp.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{exp.company}</span>
                        <span className={styles.latexItalic}>{exp.location || ''}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{exp.title}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(exp.startDate)} — {exp.current ? t('Sekarang', 'Present') : formatMonthYear(exp.endDate)}</span>
                      </div>
                      {exp.description && (
                        <ul className={styles.latexList}>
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
              {experience.filter(e => isInternshipExperience(e)).length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'PENGALAMAN MAGANG' : 'INTERNSHIP EXPERIENCE'}</div>
                  {experience.filter(e => isInternshipExperience(e)).map(exp => (
                    <div key={exp.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{exp.company}</span>
                        <span className={styles.latexItalic}>{exp.location || ''}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{exp.title}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(exp.startDate)} — {exp.current ? t('Sekarang', 'Present') : formatMonthYear(exp.endDate)}</span>
                      </div>
                      {exp.description && (
                        <ul className={styles.latexList}>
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
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'ORGANISASI' : 'ORGANIZATIONS'}</div>
                  {organizations.map(org => (
                    <div key={org.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{org.role}</span>
                        <span className={styles.latexItalic}>{org.city || ''}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{org.organization}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(org.startDate)} — {org.current ? t('Sekarang', 'Present') : formatMonthYear(org.endDate)}</span>
                      </div>
                      {org.description && (
                        <ul className={styles.latexList}>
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
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'SERTIFIKASI' : 'CERTIFICATIONS'}</div>
                  {certifications.map(cert => (
                    <div key={cert.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{cert.name}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(cert.date)}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{cert.issuer} {cert.credentialId ? ` | ID: ${cert.credentialId}` : ''}</span>
                        <span className={styles.latexItalic}></span>
                      </div>
                      {cert.url && (
                        <div className={styles.latexRow} style={{ marginTop: '2px' }}>
                          <a href={cert.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic', textDecoration: 'none' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span> {t('Sertifikat', 'Certificate')}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {/* Skills */}
              {skills.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'KEAHLIAN TEKNIS' : 'TECHNICAL SKILLS'}</div>
                  {(['Soft Skill', 'Hard Skill', 'Software'] as const).map(type => {
                    const items = skills.filter((s: any) => s.type === type)
                    if (items.length === 0) return null
                    return (
                      <div key={type} className={styles.latexRow} style={{ marginBottom: '2px' }}>
                        <span className={styles.latexBold} style={{ minWidth: '90px' }}>{getSkillTypeLabel(type)}</span>
                        <span className={styles.latexText} style={{ flex: 1 }}>
                          {items.map((s: any) => showSkillLevel ? `${s.name} (${s.level}/5)` : s.name).join(', ')}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Kursus */}
              {courses.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'KURSUS & PELATIHAN' : 'COURSES & TRAINING'}</div>
                  {courses.map(c => (
                    <div key={c.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{c.name}</span>
                        <span className={styles.latexItalic} style={{ fontWeight: 700 }}>{c.location || ''}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{c.organizer}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(c.startDate)} — {c.current ? t('Sekarang', 'Present') : formatMonthYear(c.endDate)}</span>
                      </div>
                      {c.description && <div className={styles.latexText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{c.description}</div>}
                      {c.url && (
                        <div className={styles.latexRow} style={{ marginTop: '2px' }}>
                          <a href={c.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic', textDecoration: 'none' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span> {t('Sertifikat', 'Certificate')}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Prestasi */}
              {achievements.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'PRESTASI' : 'ACHIEVEMENTS'}</div>
                  {achievements.map(a => (
                    <div key={a.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{a.name}</span>
                        <span className={styles.latexItalic}>{a.year}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{a.organizer} — {getAchievementLevelLabel(a.level)}</span>
                      </div>
                      {a.description && <div className={styles.latexText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{a.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Ekskul */}
              {extracurriculars.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'EKSTRAKURIKULER' : 'EXTRACURRICULARS'}</div>
                  {extracurriculars.map(e => (
                    <div key={e.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{e.name}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <span className={styles.latexItalic}>{e.role}</span>
                        <span className={styles.latexItalic}>{formatMonthYear(e.startDate)} — {e.current ? t('Sekarang', 'Present') : formatMonthYear(e.endDate)}</span>
                      </div>
                      {e.description && <div className={styles.latexText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{e.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Hobi */}
              {hobbies.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'HOBI' : 'HOBBIES'}</div>
                  <div className={styles.latexText}>{hobbies.map(h => h.name).join(', ')}</div>
                </div>
              )}

              {/* Media Sosial */}
              {socialMedias.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'MEDIA SOSIAL' : 'SOCIAL MEDIA'}</div>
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
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'PORTOFOLIO' : 'PORTFOLIO'}</div>
                  {portfolios.map(p => (
                    <div key={p.id} className={styles.latexEntry}>
                      <div className={styles.latexRow}>
                        <span className={styles.latexBold}>{p.name}</span>
                      </div>
                      <div className={styles.latexRow}>
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.cvLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontStyle: 'italic' }}>
                          {p.url} <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>open_in_new</span>
                        </a>
                      </div>
                      {p.description && <div className={styles.latexText} style={{ marginTop: '2px', fontSize: '0.85rem' }}>{p.description}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Custom */}
              {customItems.map(c => (
                <div key={c.id} className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{(c.sectionTitle || '').toUpperCase()}</div>
                  <div className={styles.latexText}>{c.content}</div>
                </div>
              ))}
              {languages.length > 0 && (
                <div className={styles.latexSection}>
                  <div className={styles.latexSectionTitle}>{cvLanguage === 'id' ? 'BAHASA' : 'LANGUAGES'}</div>
                  <div className={styles.latexText}>
                    {languages.map(l => `${l.name} (${getFluencyLabel(l.fluency)})`).join(', ')}
                  </div>
                </div>
              )}
    </>
  )

  return (
    <div className={styles.page}>
      {/* Error Modal */}
      {errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`}>error</span>
            <h2 className={styles.modalTitle}>{errorModal.title}</h2>
            <p className={styles.modalDesc}>{errorModal.message}</p>
            <button className={styles.modalBtn} onClick={() => setErrorModal(null)}>{t('Mengerti', 'Got it')}</button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <nav className={styles.topBar}>
        <div className={styles.title}>CV Builder</div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginLeft: 'auto', marginRight: '2rem' }}>
          <select
            value={cvLanguage}
            onChange={(e) => setCvLanguage(e.target.value as 'id' | 'en')}
            className={styles.formInput}
            style={{ width: 'auto', padding: '0.4rem', background: '#333', color: '#fff', border: 'none', borderRadius: '4px' }}
          >
            <option value="id">Indonesia</option>
            <option value="en">English</option>
          </select>
        </div>
        <Link href="/dashboard" className={styles.closeBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
        </Link>
      </nav>

      <div className={`${styles.container} ${step !== 8 ? styles.containerWide : ''}`}>
        {/* Timeline */}
        <div className={styles.timelineViewport}>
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
        </div>

        {/* Editor + Live Preview Grid */}
        <div className={`${styles.editorGrid} ${step !== 8 ? styles.hasPreview : ''}`}>
        <div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Informasi Pribadi', 'Personal Information')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Isi data dasar yang akan tampil di header CV.', 'Fill in the basic details that will appear in the CV header.')}</p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.6rem', marginBottom: '1rem', border: '1.5px dashed #93c5fd', borderRadius: '10px', cursor: 'pointer', color: '#2563eb', fontWeight: 600, fontSize: '0.9rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>upload_file</span>
              {t('Upload CV lama (txt) untuk isi otomatis', 'Upload old CV (txt) to autofill')}
              <input type="file" accept=".pdf,.doc,.docx,.txt,.md,image/*" onChange={handleResumeFile} style={{ display: 'none' }} />
            </label>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{cvLanguage === 'id' ? 'Nama Depan' : "First Name"}</label>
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
                <label className={styles.formLabel}>{cvLanguage === 'id' ? 'Nama Belakang' : "Last Name"}</label>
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
              <label className={styles.formLabel}>{t('Alamat', 'Address')}</label>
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
                <label className={styles.formLabel}>{t('Nomor Telepon', 'Phone Number')}</label>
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
                  placeholder={t('linkedin.com/in/username atau https://...', 'linkedin.com/in/username or https://...')}
                  value={personalInfo.linkedin}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                />
                <div className={styles.formHelper}>https://linkedin.com/in/username</div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{t('Website URL (Opsional)', 'Website URL (Optional)')}</label>
                <input
                  className={styles.formInput}
                  placeholder={t('yourwebsite.com atau https://your...', 'yourwebsite.com or https://your...')}
                  value={personalInfo.website}
                  onChange={(e) => setPersonalInfo({ ...personalInfo, website: e.target.value })}
                />
                <div className={styles.formHelper}>{t('Ketik tanpa https:// juga bisa, akan otomatis ditambahkan', 'You can type it without https://; it will be added automatically')}</div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>{t('Profil/Objektif', 'Profile/Objective')}</label>
              <div className={styles.richTextContainer}>
                <div className={styles.richTextToolbar}>
                  <div className={styles.richTextTools}>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', setSummary, summary)}><span className="material-symbols-outlined">format_bold</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', setSummary, summary)}><span className="material-symbols-outlined">format_italic</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', setSummary, summary)}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', setSummary, summary)}><span className="material-symbols-outlined">link</span></button>
                  </div>
                  <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('summary', { role: personalInfo.role || 'Professional', experience: experience }, setSummary)} disabled={generatingAI === 'summary'}>
                    <span className="material-symbols-outlined">{generatingAI === 'summary' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'summary' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                  </button>
                </div>
                <textarea
                  className={styles.richTextarea}
                  placeholder={t('Ceritakan tentang diri Anda dan tujuan karier...', 'Tell us about yourself and your career goals...')}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={4}
                />
              </div>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${isPersonalInfoValid() ? styles.btnNextActive : ''}`} disabled={!isPersonalInfoValid()} onClick={() => setStep(2)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}

        
        {/* Step 2: Pendidikan */}
        {step === 2 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Pendidikan', 'Education')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan riwayat pendidikan Anda.', 'Add your education history.')}</p>
            </div>

            {education.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>{t('Belum ada data pendidikan', 'No education data yet')}</p>
                <button className={styles.btnBlue} onClick={openEduSelect}>{t('+ Tambah Pendidikan', '+ Add Education')}</button>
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
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteEducation(edu.id); }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openEduSelect}>{t('+ Tambah Pendidikan', '+ Add Education')}</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(1)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(3)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Pengalaman */}
        {step === 3 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Pengalaman Kerja', 'Work Experience')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan riwayat pengalaman kerja Anda.', 'Add your work experience history.')}</p>
            </div>

            {experience.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>{t('Belum ada data riwayat pekerjaan', 'No work experience data yet')}</p>
                <button className={styles.btnBlue} onClick={openExpSelect}>{t('+ Tambah Riwayat Pekerjaan', '+ Add Work Experience')}</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {experience.map(exp => (
                  <div key={exp.id} className={styles.entryCard} onClick={() => openExpForm(exp)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{exp.title} {isInternshipExperience(exp) ? `(${getEmploymentTypeLabel(exp.type)})` : ''}</div>
                        <div>{exp.company} {exp.location ? ` - ${exp.location}` : ''}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteExperience(exp.id); }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openExpSelect}>{t('+ Tambah Pengalaman', '+ Add Experience')}</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(2)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(4)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Organisasi */}
        {step === 4 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Pengalaman Organisasi', 'Organization Experience')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan riwayat organisasi yang relevan.', 'Add relevant organization experience.')}</p>
            </div>

            {organizations.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>{t('Belum ada data organisasi', 'No organization data yet')}</p>
                <button className={styles.btnBlue} onClick={openOrgSelect}>{t('+ Tambah Organisasi', '+ Add Organization')}</button>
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
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteOrganization(org.id); }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openOrgSelect}>{t('+ Tambah Organisasi', '+ Add Organization')}</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(3)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(5)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Sertifikasi */}
        {step === 5 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Sertifikasi', 'Certifications')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan sertifikasi profesional yang relevan.', 'Add relevant professional certifications.')}</p>
            </div>

            {certifications.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>{t('Belum ada data sertifikasi', 'No certification data yet')}</p>
                <button className={styles.btnBlue} onClick={openCertSelect}>{t('+ Tambah Sertifikasi', '+ Add Certification')}</button>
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
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteCertification(cert.id); }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openCertSelect}>{t('+ Tambah Sertifikasi', '+ Add Certification')}</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(4)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(6)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Bahasa */}
        {step === 6 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Bahasa', 'Languages')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan bahasa yang Anda kuasai.', 'Add the languages you speak.')}</p>
            </div>

            {languages.length === 0 ? (
              <div className={styles.emptyStateContainer}>
                <p className={styles.emptyStateText}>{t('Belum ada data bahasa', 'No language data yet')}</p>
                <button className={styles.btnBlue} onClick={openLangSelect}>{t('+ Tambah Bahasa', '+ Add Language')}</button>
              </div>
            ) : (
              <div className={styles.sectionBlock}>
                {languages.map((lang: any) => (
                  <div key={lang.id || lang.name} className={styles.entryCard} onClick={() => openLangForm(lang)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{lang.name}</div>
                        <div>{getFluencyLabel(lang.fluency)}</div>
                      </div>
                      <button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); deleteLanguage(lang.id || lang.name); }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={openLangSelect}>{t('+ Tambah Bahasa', '+ Add Language')}</button>
              </div>
            )}

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(5)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(7)}>{cvLanguage === 'id' ? 'Berikutnya' : 'Next'}</button>
              </div>
            </div>
          </div>
        )}


        {/* Step 7: Lainnya */}
        {step === 7 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>{t('Lainnya', 'Others')}</h2>
              <p className={styles.stepHeaderDesc}>{t('Tambahkan bagian tambahan untuk melengkapi CV Anda.', 'Add extra sections to complete your CV.')}</p>
            </div>

            {/* Active sections */}
            {activeSections.includes('skills') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Keahlian', 'Skills')}</div>
                  <SectionControls type="skills" />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: '#eff6ff', borderRadius: '8px', marginBottom: '1rem', border: '1.5px solid #bfdbfe' }}>
                  <input type="checkbox" id="showSkillLevel" checked={showSkillLevel} onChange={e => setShowSkillLevel(e.target.checked)} />
                  <label htmlFor="showSkillLevel" style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t('Tampilkan level keahlian di preview', 'Show skill levels in preview')}</label>
                </div>

                {/* Soft Skills */}
                {skills.filter((s: any) => s.type === 'Soft Skill').length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{getSkillTypeLabel('Soft Skill').toUpperCase()}</div>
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
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{getSkillTypeLabel('Hard Skill').toUpperCase()}</div>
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
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b7280', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{getSkillTypeLabel('Software').toUpperCase()}</div>
                    <div className={styles.skillGrid}>
                      {skills.map((s: any, i: number) => s.type === 'Software' ? (
                        <div key={i} className={styles.skillPill} onClick={() => openSkillEdit(i)} style={{ cursor: 'pointer' }}>{s.name}<button className={styles.skillRemove} onClick={e => { e.stopPropagation(); setSkills(skills.filter((_: any, idx: number) => idx !== i)) }}>✕</button></div>
                      ) : null)}
                    </div>
                  </div>
                )}

                <button className={styles.btnDashedBlue} onClick={openSkillModal}>{t('+ Tambah Banyak Keahlian', '+ Add Multiple Skills')}</button>
              </div>
            )}

            {activeSections.includes('courses') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Kursus', 'Courses')}</div>
                  <SectionControls type="courses" />
                </div>
                {courses.map(c => (
                  <div key={c.id} className={styles.entryCard} onClick={() => openCourseForm(c)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{c.name}</div><div>{c.organizer}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteCourse(c.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openCourseForm()}>{t('+ Tambah Kursus', '+ Add Course')}</button>
              </div>
            )}

            {activeSections.includes('achievements') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Prestasi', 'Achievements')}</div>
                  <SectionControls type="achievements" />
                </div>
                {achievements.map(a => (
                  <div key={a.id} className={styles.entryCard} onClick={() => openAchForm(a)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{a.name}</div><div>{a.organizer} - {getAchievementLevelLabel(a.level)}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteAchievement(a.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openAchForm()}>{t('+ Tambah Prestasi', '+ Add Achievement')}</button>
              </div>
            )}

            {activeSections.includes('socialMedia') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Media Sosial', 'Social Media')}</div>
                  <SectionControls type="socialMedia" />
                </div>
                {socialMedias.map(s => (
                  <div key={s.id} className={styles.entryCard} onClick={() => openSocialForm(s)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{s.platform}</div><div>@{s.username}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteSocialMedia(s.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openSocialForm()}>{t('+ Tambah Media Sosial', '+ Add Social Media')}</button>
              </div>
            )}

            {activeSections.includes('extracurriculars') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Ekstrakurikuler', 'Extracurriculars')}</div>
                  <SectionControls type="extracurriculars" />
                </div>
                {extracurriculars.map(e => (
                  <div key={e.id} className={styles.entryCard} onClick={() => openExtForm(e)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{e.name}</div><div>{e.role}</div></div>
                      <button className={styles.deleteBtn} onClick={ev => { ev.stopPropagation(); deleteExtracurricular(e.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openExtForm()}>{t('+ Tambah Ekstrakurikuler', '+ Add Extracurricular')}</button>
              </div>
            )}

            {activeSections.includes('hobbies') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Hobi', 'Hobbies')}</div>
                  <SectionControls type="hobbies" />
                </div>
                {hobbies.map(h => (
                  <div key={h.id} className={styles.entryCard} onClick={() => openHobbyForm(h)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{h.name}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteHobby(h.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openHobbyForm()}>{t('+ Tambah Hobi', '+ Add Hobby')}</button>
              </div>
            )}

            {activeSections.includes('portfolios') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Portofolio', 'Portfolio')}</div>
                  <SectionControls type="portfolios" />
                </div>
                {portfolios.map(p => (
                  <div key={p.id} className={styles.entryCard} onClick={() => openPortForm(p)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{p.name}</div><div>{p.url}</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deletePortfolio(p.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openPortForm()}>{t('+ Tambah Portofolio', '+ Add Portfolio')}</button>
              </div>
            )}

            {activeSections.includes('custom') && (
              <div className={styles.sectionBlock}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.sectionLabel}>{t('Kustom', 'Custom')}</div>
                  <SectionControls type="custom" />
                </div>
                {customItems.map(c => (
                  <div key={c.id} className={styles.entryCard} onClick={() => openCustomForm(c)} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><div style={{ fontWeight: 'bold' }}>{c.sectionTitle}</div><div>{c.content?.substring(0, 50)}...</div></div>
                      <button className={styles.deleteBtn} onClick={e => { e.stopPropagation(); deleteCustomItem(c.id) }}>× {t('Hapus', 'Delete')}</button>
                    </div>
                  </div>
                ))}
                <button className={styles.btnDashedBlue} onClick={() => openCustomForm()}>{t('+ Tambah Kustom', '+ Add Custom')}</button>
              </div>
            )}

            {/* Add Section Button */}
            <div style={{ marginTop: '1.5rem' }}>
              <button className={styles.btnBlue} onClick={() => setSectionPickerOpen(true)} style={{ width: '100%' }}>{t('+ Tambah Bagian', '+ Add Section')}</button>
            </div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => setStep(6)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} onClick={() => setStep(8)}>{cvLanguage === 'id' ? 'Preview →' : 'Preview →'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 8: Preview & Download */}
        {step === 8 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Preview CV</h2>
              <p className={styles.stepHeaderDesc}>{t('Review dan unduh CV Anda sebagai PDF atau DOCX.', 'Review and download your CV as PDF or DOCX.')}</p>
            </div>

            <div ref={previewRef} className={styles.latexPreview}>{previewInner}</div>

            <div className={styles.bottomNav}>
              <div style={{ display: 'flex', width: '100%', gap: '1rem', flexWrap: 'wrap' }}>
                <button className={styles.btnBack} onClick={() => setStep(7)}>{cvLanguage === 'id' ? 'Kembali' : 'Back'}</button>
                <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
                  {saving ? (cvLanguage === 'id' ? 'Menyimpan...' : 'Saving...') : (cvLanguage === 'id' ? 'Simpan CV' : 'Save CV')}
                </button>
                <button className={styles.btnDownload} onClick={handleDownloadDOCX}>
                  Download DOCX
                </button>
                <button className={styles.btnDownload} onClick={handleDownloadPDF} disabled={!isPdfReady && pdfStatus !== 'error'} aria-busy={isPdfPreparing}>
                  <span>{pdfButtonLabel}</span>
                  <span hidden>
                  {cvLanguage === 'id' ? 'Download PDF' : 'Download PDF'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
        </div>{/* /editor column */}

        {/* Live Preview Pane (steps 1-7) */}
        {step !== 8 && (
          <div className={styles.previewPane}>
            <div className={styles.previewPaneInner}>
              <div className={styles.previewPaneTitle}>
                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>visibility</span> Live Preview
              </div>
              <div className={styles.latexPreview} style={{ transform: 'scale(0.85)', transformOrigin: 'top left', width: '117.65%' }}>{previewInner}</div>
            </div>
          </div>
        )}
        </div>

        {/* Modal State Management */}
        {eduModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Pendidikan', 'Select Education')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>{t('Gunakan Data Sebelumnya', 'Use Previous Data')}</h3>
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
                    {t('Belum ada riwayat data pendidikan yang Anda buat.', 'No education history has been created yet.')}
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>{t('Buat Baru', 'Create New')}</h3>
                <button className={styles.btnDashedBlue} onClick={() => openEduForm()}>
                  {t('+ Buat Pendidikan Baru', '+ Create New Education')}
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setEduModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={() => setEduModal(null)}>{t('Konfirmasi', 'Confirm')}</button>
              </div>
            </div>
          </div>
        )}

        {eduModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Buat Pendidikan Baru', 'Create New Education')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Jenjang Pendidikan', 'Education Level')}</label>
                  <select className={styles.formInputSoft} value={eduForm.degreeLevel} onChange={e => setEduForm({...eduForm, degreeLevel: e.target.value})}>
                    <option value="">{t('Pilih Jenjang', 'Select Level')}</option>
                    {EDUCATION_LEVEL_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{t(option.id, option.en)}</option>
                    ))}
                  </select>
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Program Studi' : "Field of Study"}</label>
                  <input className={styles.formInputSoft} placeholder="Teknik Informatika" value={eduForm.fieldOfStudy} onChange={e => setEduForm({...eduForm, fieldOfStudy: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Institusi' : "Institution"}</label>
                  <input className={styles.formInputSoft} placeholder="Universitas Indonesia" value={eduForm.institution} onChange={e => setEduForm({...eduForm, institution: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Kota' : "City"}</label>
                  <input className={styles.formInputSoft} placeholder="Jakarta" value={eduForm.city} onChange={e => setEduForm({...eduForm, city: e.target.value})} />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Mulai' : "Start Date"}</label>
                    <input type="month" className={styles.formInputSoft} value={eduForm.startDate} onChange={e => setEduForm({...eduForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Selesai' : "End Date"}</label>
                    <input type="month" className={styles.formInputSoft} value={eduForm.endDate} disabled={eduForm.current} onChange={e => setEduForm({...eduForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="eduCurrent" checked={eduForm.current} onChange={e => setEduForm({...eduForm, current: e.target.checked})} />
                  <label htmlFor="eduCurrent">{cvLanguage === 'id' ? 'Masih bersekolah/kuliah di sini' : "Currently study here"}</label>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'IPK/Nilai' : "GPA/Score"}</label>
                    <input className={styles.formInputSoft} placeholder="3.75" value={eduForm.gpa} onChange={e => setEduForm({...eduForm, gpa: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Skala Maksimal' : "Max Score"}</label>
                    <input className={styles.formInputSoft} placeholder="4.00" value={eduForm.maxGpa} onChange={e => setEduForm({...eduForm, maxGpa: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div className={styles.richTextContainer} style={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                    <div className={styles.richTextToolbar} style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setEduForm({...eduForm, description: val}), eduForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('education_description', { degree: eduForm.degree, institution: eduForm.institution, gpa: eduForm.gpa }, val => setEduForm({...eduForm, description: val}))} disabled={generatingAI === 'education_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'education_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'education_description' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder={t('IPK, prestasi, atau informasi tambahan...', 'GPA, achievements, or additional information...')}
                      value={eduForm.description}
                      onChange={e => setEduForm({...eduForm, description: e.target.value})}
                      rows={3}
                      style={{ boxShadow: 'none', minHeight: '80px', fontWeight: 'normal', fontStyle: 'normal' }}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setEduModal('select')}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveEduForm} disabled={!isEduFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button>
              </div>
            </div>
          </div>
        )}

        {expModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Riwayat Pekerjaan', 'Select Work Experience')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>{t('Gunakan Data Sebelumnya', 'Use Previous Data')}</h3>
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
                    {t('Belum ada riwayat data pekerjaan yang Anda buat.', 'No work history has been created yet.')}
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>{t('Buat Baru', 'Create New')}</h3>
                <button className={styles.btnDashedBlue} onClick={() => openExpForm()}>
                  {t('+ Buat Riwayat Pekerjaan Baru', '+ Create New Work Experience')}
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setExpModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={() => setExpModal(null)}>{t('Konfirmasi', 'Confirm')}</button>
              </div>
            </div>
          </div>
        )}

        {expModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Buat Riwayat Pekerjaan Baru', 'Create New Work Experience')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Posisi', 'Job Title')}</label>
                    <input className={styles.formInputSoft} placeholder={t('Cari atau ketik posisi', 'Search or type a job title')} value={expForm.title} onChange={e => setExpForm({...expForm, title: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Perusahaan', 'Company')}</label>
                    <input className={styles.formInputSoft} placeholder="Tech Corp" value={expForm.company} onChange={e => setExpForm({...expForm, company: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Kota' : "City"}</label>
                  <input className={styles.formInputSoft} placeholder="Jakarta" value={expForm.location} onChange={e => setExpForm({...expForm, location: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Status Karyawan', 'Employment Type')}</label>
                  <select className={styles.formInputSoft} value={expForm.type} onChange={e => setExpForm({...expForm, type: e.target.value})}>
                    {EMPLOYMENT_TYPE_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{t(option.id, option.en)}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Tanggal Mulai', 'Start Date')}</label>
                    <input type="month" className={styles.formInputSoft} value={expForm.startDate} onChange={e => setExpForm({...expForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Tanggal Selesai', 'End Date')}</label>
                    <input type="month" className={styles.formInputSoft} value={expForm.endDate} disabled={expForm.current} onChange={e => setExpForm({...expForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="expCurrent" checked={expForm.current} onChange={e => setExpForm({...expForm, current: e.target.checked})} />
                  <label htmlFor="expCurrent">{cvLanguage === 'id' ? 'Masih bekerja di sini' : "Currently work here"}</label>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setExpForm({...expForm, description: val}), expForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('experience_description', { title: expForm.title, company: expForm.company }, val => setExpForm({...expForm, description: val}))} disabled={generatingAI === 'experience_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'experience_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'experience_description' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder={t('Jelaskan tanggung jawab dan pencapaian Anda...', 'Describe your responsibilities and achievements...')}
                      value={expForm.description || ''}
                      onChange={e => setExpForm({...expForm, description: e.target.value})}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setExpModal('select')}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveExpForm} disabled={!isExpFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button>
              </div>
            </div>
          </div>
        )}


        {orgModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Organisasi', 'Select Organization')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>{t('Gunakan Data Sebelumnya', 'Use Previous Data')}</h3>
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
                    {t('Belum ada riwayat data organisasi yang Anda buat.', 'No organization history has been created yet.')}
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>{t('Buat Baru', 'Create New')}</h3>
                <button className={styles.btnDashedBlue} onClick={() => openOrgForm()}>
                  {t('+ Buat Organisasi Baru', '+ Create New Organization')}
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setOrgModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={() => setOrgModal(null)}>{t('Konfirmasi', 'Confirm')}</button>
              </div>
            </div>
          </div>
        )}

        {orgModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Buat Organisasi Baru', 'Create New Organization')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Jabatan', 'Role')}</label>
                    <input className={styles.formInputSoft} placeholder="Ketua" value={orgForm.role || ''} onChange={e => setOrgForm({...orgForm, role: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Nama Organisasi' : "Organization Name"}</label>
                    <input className={styles.formInputSoft} placeholder="Himpunan Mahasiswa" value={orgForm.organization || ''} onChange={e => setOrgForm({...orgForm, organization: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Mulai' : "Start Date"}</label>
                    <input type="month" className={styles.formInputSoft} value={orgForm.startDate || ''} onChange={e => setOrgForm({...orgForm, startDate: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Selesai' : "End Date"}</label>
                    <input type="month" className={styles.formInputSoft} value={orgForm.endDate || ''} disabled={orgForm.current} onChange={e => setOrgForm({...orgForm, endDate: e.target.value})} />
                  </div>
                </div>

                <div className={styles.checkboxContainer}>
                  <input type="checkbox" id="orgCurrent" checked={!!orgForm.current} onChange={e => setOrgForm({...orgForm, current: e.target.checked})} />
                  <label htmlFor="orgCurrent">{t('Masih aktif di organisasi ini', 'Currently active in this organization')}</label>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Kota' : "City"}</label>
                  <input className={styles.formInputSoft} placeholder="Bandung" value={orgForm.city || ''} onChange={e => setOrgForm({...orgForm, city: e.target.value})} />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div className={styles.richTextContainer} style={{ border: '1px solid #e5e7eb', boxShadow: 'none' }}>
                    <div className={styles.richTextToolbar} style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                      <div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('link', val => setOrgForm({...orgForm, description: val}), orgForm.description || '')}><span className="material-symbols-outlined">link</span></button>
                      </div>
                      <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('organization_description', { role: orgForm.role, organization: orgForm.organization }, val => setOrgForm({...orgForm, description: val}))} disabled={generatingAI === 'organization_description'}>
                        <span className="material-symbols-outlined">{generatingAI === 'organization_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'organization_description' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                      </button>
                    </div>
                    <textarea
                      className={styles.richTextarea}
                      placeholder={t('Deskripsi tanggung jawab dan prestasi dalam organisasi...', 'Describe responsibilities and achievements in the organization...')}
                      value={orgForm.description || ''}
                      onChange={e => setOrgForm({...orgForm, description: e.target.value})}
                      rows={3}
                      style={{ boxShadow: 'none', minHeight: '80px', fontWeight: 'normal', fontStyle: 'normal' }}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setOrgModal('select')}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveOrgForm} disabled={!isOrgFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button>
              </div>
            </div>
          </div>
        )}

        {certModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Sertifikasi', 'Select Certification')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>{t('Gunakan Data Sebelumnya', 'Use Previous Data')}</h3>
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
                    {t('Belum ada riwayat data sertifikasi yang Anda buat.', 'No certification history has been created yet.')}
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>{t('Buat Baru', 'Create New')}</h3>
                <button className={styles.btnDashedBlue} onClick={() => openCertForm()}>
                  {t('+ Buat Sertifikasi Baru', '+ Create New Certification')}
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setCertModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={() => setCertModal(null)}>{t('Konfirmasi', 'Confirm')}</button>
              </div>
            </div>
          </div>
        )}

        {certModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Buat Sertifikasi Baru', 'Create New Certification')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Nama Sertifikasi', 'Certification Name')}</label>
                  <input className={styles.formInputSoft} placeholder="AWS Certified Solutions Architect" value={certForm.name || ''} onChange={e => setCertForm({...certForm, name: e.target.value})} />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Penerbit' : "Issuer"}</label>
                  <input className={styles.formInputSoft} placeholder="Amazon Web Services" value={certForm.issuer || ''} onChange={e => setCertForm({...certForm, issuer: e.target.value})} />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Tanggal Terbit', 'Issue Date')}</label>
                    <input type="month" className={styles.formInputSoft} value={certForm.date || ''} onChange={e => setCertForm({...certForm, date: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabelSoft}>{t('Nomor Sertifikat', 'Certificate Number')}</label>
                    <input className={styles.formInputSoft} placeholder="ABC123456" value={certForm.credentialId || ''} onChange={e => setCertForm({...certForm, credentialId: e.target.value})} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('URL Verifikasi', 'Verification URL')}</label>
                  <input className={styles.formInputSoft} placeholder="https://verify.example.com/cert/123" value={certForm.url || ''} onChange={e => setCertForm({...certForm, url: e.target.value})} />
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setCertModal('select')}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveCertForm} disabled={!isCertFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button>
              </div>
            </div>
          </div>
        )}

        {langModal === 'select' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Bahasa', 'Select Language')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <h3 className={styles.modalSectionTitle}>{t('Gunakan Data Sebelumnya', 'Use Previous Data')}</h3>
                {profileData.languages.length > 0 ? (
                  <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {profileData.languages.map((lang, idx) => (
                      <div key={idx} className={styles.entryCard} onClick={() => { setLanguages([...languages, { ...lang, id: crypto.randomUUID() }]); setLangModal(null); }} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 'bold' }}>{lang.name}</div>
                        <div style={{ fontSize: '0.85rem' }}>{getFluencyLabel(lang.fluency)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.helperTextSoft}>
                    {t('Belum ada riwayat data bahasa yang Anda buat.', 'No language history has been created yet.')}
                  </p>
                )}
                <h3 className={styles.modalSectionTitle}>{t('Buat Baru', 'Create New')}</h3>
                <button className={styles.btnDashedBlue} onClick={() => openLangForm()}>
                  {t('+ Buat Bahasa Baru', '+ Create New Language')}
                </button>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setLangModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={() => setLangModal(null)}>{t('Konfirmasi', 'Confirm')}</button>
              </div>
            </div>
          </div>
        )}

        {langModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Buat Bahasa Baru', 'Create New Language')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Nama Bahasa', 'Language Name')}</label>
                  <input className={styles.formInputSoft} placeholder="English" value={langForm.name || ''} onChange={e => setLangForm({...langForm, name: e.target.value})} />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Tingkat Kemahiran', 'Fluency')}</label>
                  <select className={styles.formInputSoft} value={langForm.fluency || ''} onChange={e => setLangForm({...langForm, fluency: e.target.value})}>
                    <option value="">{t('Pilih Tingkat', 'Select Level')}</option>
                    {LANGUAGE_FLUENCY_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{t(option.id, option.en)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className={styles.modalFooterSoft}>
                <button className={styles.btnCancelSoft} onClick={() => setLangModal('select')}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveLangForm} disabled={!isLangFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button>
              </div>
            </div>
          </div>
        )}

        {/* Section Picker Modal */}
        {sectionPickerOpen && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}>
                <h2 className={styles.modalHeaderTitleSoft}>{t('Pilih Bagian untuk Ditambahkan', 'Select Section to Add')}</h2>
              </div>
              <div className={styles.modalBodySoft}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {[
                    { key: 'skills', icon: 'bolt', title: t('Keahlian', 'Skills'), desc: t('Soft skill, hard skill, dan software', 'Soft skills, hard skills, and software') },
                    { key: 'courses', icon: 'menu_book', title: t('Kursus', 'Courses'), desc: t('Sertakan kursus, bootcamp, atau pelatihan', 'Include courses, bootcamps, or training') },
                    { key: 'achievements', icon: 'trophy', title: t('Prestasi', 'Achievements'), desc: t('Prestasi atau penghargaan yang pernah diraih', 'Achievements or awards you have earned') },
                    { key: 'socialMedia', icon: 'alternate_email', title: t('Media Sosial', 'Social Media'), desc: t('Akun media sosial profesional seperti LinkedIn atau GitHub', 'Professional social accounts such as LinkedIn or GitHub') },
                    { key: 'extracurriculars', icon: 'track_changes', title: t('Ekstrakurikuler', 'Extracurriculars'), desc: t('Kegiatan ekstrakurikuler yang pernah diikuti', 'Extracurricular activities you have joined') },
                    { key: 'hobbies', icon: 'interests', title: t('Hobi', 'Hobbies'), desc: t('Hobi atau minat pribadi yang relevan', 'Relevant hobbies or personal interests') },
                    { key: 'portfolios', icon: 'work', title: t('Portofolio', 'Portfolio'), desc: t('Tautan portofolio atau karya yang dapat diakses online', 'Portfolio links or work that can be accessed online') },
                    { key: 'custom', icon: 'tune', title: t('Kustom', 'Custom'), desc: t('Buat bagian khusus sesuai kebutuhan CV Anda', 'Create a custom section for your CV') },
                  ].map(item => (
                    <button key={item.key} onClick={() => addSection(item.key)} disabled={activeSections.includes(item.key)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #e5e7eb', borderRadius: '12px', background: activeSections.includes(item.key) ? '#f3f4f6' : '#fff', cursor: activeSections.includes(item.key) ? 'not-allowed' : 'pointer', textAlign: 'left', opacity: activeSections.includes(item.key) ? 0.5 : 1 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>{item.icon}</span>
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
                <button className={styles.btnCancelSoft} onClick={() => setSectionPickerOpen(false)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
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
                  <h2 className={styles.modalHeaderTitleSoft}>{t('Tambah Banyak Keahlian', 'Add Multiple Skills')}</h2>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>{t('Pilih dari daftar atau ketik keahlian sendiri', 'Choose from the list or type your own skill')}</p>
                </div>
                <button onClick={() => setSkillModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className={styles.modalBodySoft} style={{ flex: 1, overflow: 'auto' }}>
                <div style={{ fontSize: '0.85rem', color: '#3b82f6', fontWeight: 700, marginBottom: '0.5rem' }}>{t('Pilih Jenis Keahlian', 'Select Skill Type')}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  {(['soft', 'hard', 'software'] as const).map(tab => (
                    <button key={tab} onClick={() => setSkillTab(tab)}
                      style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', border: skillTab === tab ? '2px solid #3b82f6' : '1.5px solid #e5e7eb', background: skillTab === tab ? '#eff6ff' : '#fff', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', color: skillTab === tab ? '#3b82f6' : '#374151' }}>
                      {tab === 'soft' ? getSkillTypeLabel('Soft Skill') : tab === 'hard' ? getSkillTypeLabel('Hard Skill') : getSkillTypeLabel('Software')}
                    </button>
                  ))}
                </div>
                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                  <span className="material-symbols-outlined" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '1.25rem' }}>search</span>
                  <input className={styles.formInputSoft} placeholder={t('Ketik nama keahlian...', 'Type a skill name...')} value={skillSearch} onChange={e => setSkillSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
                </div>
                <div style={{ fontSize: '0.85rem', color: '#3b82f6', fontWeight: 700, marginBottom: '0.5rem' }}>{t('Pilih dari Daftar', 'Choose from List')} ({getFilteredSkills().length} {t('skill', 'skills')})</div>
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
                <button className={styles.btnCancelSoft} onClick={() => setSkillModalOpen(false)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={confirmSkillModal} disabled={selectedSkillsInModal.length === 0}>{t('+ Tambah', '+ Add')}</button>
              </div>
            </div>
          </div>
        )}

        {/* Skill Edit Modal */}
        {skillEditModal && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Edit Keahlian', 'Edit Skills')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Jenis Keahlian', 'Skill Type')} <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className={styles.formInputSoft} value={skillEditForm.type} onChange={e => setSkillEditForm({...skillEditForm, type: e.target.value})}>
                    <option value="Soft Skill">{getSkillTypeLabel('Soft Skill')}</option>
                    <option value="Hard Skill">{getSkillTypeLabel('Hard Skill')}</option>
                    <option value="Software">{getSkillTypeLabel('Software')}</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Nama Keahlian', 'Skill Name')} <span style={{ color: '#ef4444' }}>*</span></label>
                  <input className={styles.formInputSoft} placeholder="Adaptasi" value={skillEditForm.name} onChange={e => setSkillEditForm({...skillEditForm, name: e.target.value})} list="skillSuggestions" />
                  <datalist id="skillSuggestions">
                    {(skillEditForm.type === 'Soft Skill' ? SOFT_SKILLS : skillEditForm.type === 'Hard Skill' ? HARD_SKILLS : SOFTWARE_SKILLS).map(s => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabelSoft}>{t('Level Keahlian (1-5)', 'Skill Level (1-5)')}</label>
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
                <button className={styles.btnCancelSoft} onClick={() => setSkillEditModal(false)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button>
                <button className={styles.btnConfirmSoft} onClick={saveSkillEdit} disabled={!isSkillEditFormValid()}>{editingSkillIdx !== null ? t('Perbarui', 'Update') : t('Tambah', 'Add')}</button>
              </div>
            </div>
          </div>
        )}

        {/* Course Modal */}
        {courseModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Kursus Baru', 'Create New Course')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Nama Kursus/Pelatihan', 'Course/Training Name')}</label><input className={styles.formInputSoft} placeholder="Full Stack Web Development" value={courseForm.name || ''} onChange={e => setCourseForm({...courseForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Penyelenggara', 'Organizer')}</label><input className={styles.formInputSoft} placeholder="Binar Academy" value={courseForm.organizer || ''} onChange={e => setCourseForm({...courseForm, organizer: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Mulai' : "Start Date"}</label><input type="month" className={styles.formInputSoft} value={courseForm.startDate || ''} onChange={e => setCourseForm({...courseForm, startDate: e.target.value})} /></div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Selesai' : "End Date"}</label><input type="month" className={styles.formInputSoft} value={courseForm.endDate || ''} disabled={!!courseForm.current} onChange={e => setCourseForm({...courseForm, endDate: e.target.value})} /></div>
                </div>
                <div className={styles.checkboxContainer}><input type="checkbox" id="courseCurrent" checked={!!courseForm.current} onChange={e => setCourseForm({...courseForm, current: e.target.checked})} /><label htmlFor="courseCurrent">{t('Masih mengikuti kursus ini', 'Currently taking this course')}</label></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Lokasi', 'Location')}</label><input className={styles.formInputSoft} placeholder="Jakarta / Online" value={courseForm.location || ''} onChange={e => setCourseForm({...courseForm, location: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Link Kursus', 'Course Link')}</label><input className={styles.formInputSoft} placeholder="https://example.com/course" value={courseForm.url || ''} onChange={e => setCourseForm({...courseForm, url: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div className={styles.richTextContainer} style={{ flex: 1, marginBottom: 0 }}>
                      <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setCourseForm({...courseForm, description: v}), courseForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                      </div></div>
                      <textarea className={styles.richTextarea} placeholder={t('Topik yang dipelajari, keahlian yang didapat...', 'Topics learned and skills gained...')} value={courseForm.description || ''} onChange={e => setCourseForm({...courseForm, description: e.target.value})} rows={3} />
                    </div>
                    <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('course_description', { name: courseForm.name, organizer: courseForm.organizer }, val => setCourseForm({...courseForm, description: val}))} disabled={generatingAI === 'course_description'}>
                      <span className="material-symbols-outlined">{generatingAI === 'course_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'course_description' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                    </button>
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setCourseModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveCourseForm} disabled={!isCourseFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Achievement Modal */}
        {achievementModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Prestasi Baru', 'Create New Achievement')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Nama Prestasi', 'Achievement Name')}</label><input className={styles.formInputSoft} placeholder="Employee of the Year 2023" value={achForm.name || ''} onChange={e => setAchForm({...achForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Penyelenggara', 'Organizer')}</label><input className={styles.formInputSoft} placeholder="PT Teknologi Digital Indonesia" value={achForm.organizer || ''} onChange={e => setAchForm({...achForm, organizer: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Tingkat', 'Level')}</label>
                    <select className={styles.formInputSoft} value={achForm.level || ''} onChange={e => setAchForm({...achForm, level: e.target.value})}>
                      <option value="">{t('Pilih Tingkat', 'Select Level')}</option>
                      {ACHIEVEMENT_LEVEL_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>{t(option.id, option.en)}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Tahun', 'Year')}</label><input className={styles.formInputSoft} placeholder="2023" value={achForm.year || ''} onChange={e => setAchForm({...achForm, year: e.target.value})} /></div>
                </div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div className={styles.richTextContainer} style={{ flex: 1, marginBottom: 0 }}>
                      <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                        <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setAchForm({...achForm, description: v}), achForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                      </div></div>
                      <textarea className={styles.richTextarea} placeholder={t('Deskripsi prestasi dan pencapaian...', 'Describe the achievement and outcome...')} value={achForm.description || ''} onChange={e => setAchForm({...achForm, description: e.target.value})} rows={3} />
                    </div>
                    <button className={styles.aiBtn} type="button" onClick={() => handleGenerateAI('achievement_description', { name: achForm.name, organizer: achForm.organizer, level: achForm.level }, val => setAchForm({...achForm, description: val}))} disabled={generatingAI === 'achievement_description'}>
                      <span className="material-symbols-outlined">{generatingAI === 'achievement_description' ? 'hourglass_empty' : 'magic_button'}</span> {generatingAI === 'achievement_description' ? t('Membuat...', 'Generating...') : t('Buat dengan AI', 'Generate with AI')}
                    </button>
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setAchievementModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveAchForm} disabled={!isAchievementFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Social Media Modal */}
        {socialModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Media Sosial Baru', 'Create New Social Media')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Platform *', 'Platform *')}</label>
                  <select className={styles.formInputSoft} value={socialForm.platform || ''} onChange={e => updateSocialForm({ platform: e.target.value })}>
                    <option value="">{t('Pilih Platform', 'Select Platform')}</option><option>LinkedIn</option><option>GitHub</option><option>Instagram</option><option>Twitter/X</option><option>YouTube</option><option>Dribbble</option><option>Behance</option><option>Facebook</option><option>TikTok</option><option>Medium</option>
                  </select>
                </div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Username *', 'Username *')}</label><input className={styles.formInputSoft} placeholder="johndoe" value={socialForm.username || ''} onChange={e => updateSocialForm({ username: e.target.value })} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('URL (Otomatis)', 'URL (Automatic)')}</label><input className={styles.formInputSoft} value={socialForm.url || ''} readOnly style={{ background: '#f9fafb', color: '#6b7280' }} /></div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setSocialModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveSocialForm} disabled={!isSocialFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Hobby Modal */}
        {hobbyModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Hobi Baru', 'Create New Hobby')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Nama Hobi', 'Hobby Name')}</label><input className={styles.formInputSoft} placeholder={t('Fotografi', 'Photography')} value={hobbyForm.name || ''} onChange={e => setHobbyForm({...hobbyForm, name: e.target.value})} /></div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setHobbyModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveHobbyForm} disabled={!isHobbyFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Extracurricular Modal */}
        {extModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Ekstrakurikuler Baru', 'Create New Extracurricular')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Nama Kegiatan', 'Activity Name')}</label><input className={styles.formInputSoft} placeholder={t('Paduan Suara', 'Choir')} value={extForm.name || ''} onChange={e => setExtForm({...extForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Jabatan/Peran', 'Role')}</label><input className={styles.formInputSoft} placeholder={t('Anggota', 'Member')} value={extForm.role || ''} onChange={e => setExtForm({...extForm, role: e.target.value})} /></div>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Mulai' : "Start Date"}</label><input type="month" className={styles.formInputSoft} value={extForm.startDate || ''} onChange={e => setExtForm({...extForm, startDate: e.target.value})} /></div>
                  <div className={styles.formGroup}><label className={styles.formLabelSoft}>{cvLanguage === 'id' ? 'Tanggal Selesai' : "End Date"}</label><input type="month" className={styles.formInputSoft} value={extForm.endDate || ''} disabled={!!extForm.current} onChange={e => setExtForm({...extForm, endDate: e.target.value})} /></div>
                </div>
                <div className={styles.checkboxContainer}><input type="checkbox" id="extCurrent" checked={!!extForm.current} onChange={e => setExtForm({...extForm, current: e.target.checked})} /><label htmlFor="extCurrent">{cvLanguage === 'id' ? 'Masih aktif' : "Currently active"}</label></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setExtForm({...extForm, description: v}), extForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder={t('Deskripsi kegiatan...', 'Describe the activity...')} value={extForm.description || ''} onChange={e => setExtForm({...extForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setExtModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveExtForm} disabled={!isExtracurricularFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Portfolio Modal */}
        {portfolioModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Portofolio Baru', 'Create New Portfolio')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Nama Karya', 'Work Name')}</label><input className={styles.formInputSoft} placeholder="Website E-commerce" value={portForm.name || ''} onChange={e => setPortForm({...portForm, name: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Link URL', 'URL Link')}</label><input className={styles.formInputSoft} placeholder="https://github.com/user/project" value={portForm.url || ''} onChange={e => setPortForm({...portForm, url: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Deskripsi', 'Description')}</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setPortForm({...portForm, description: v}), portForm.description || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder={t('Deskripsi karya...', 'Describe the work...')} value={portForm.description || ''} onChange={e => setPortForm({...portForm, description: e.target.value})} rows={3} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setPortfolioModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={savePortForm} disabled={!isPortfolioFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

        {/* Custom Section Modal */}
        {customModal === 'form' && (
          <div className={styles.modalOverlaySoft}>
            <div className={styles.modalContentPanel}>
              <div className={styles.modalHeaderSoft}><h2 className={styles.modalHeaderTitleSoft}>{t('Buat Bagian Kustom', 'Create Custom Section')}</h2></div>
              <div className={styles.modalBodySoft}>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Judul Bagian', 'Section Title')}</label><input className={styles.formInputSoft} placeholder={t('Proyek Riset', 'Research Project')} value={customForm.sectionTitle || ''} onChange={e => setCustomForm({...customForm, sectionTitle: e.target.value})} /></div>
                <div className={styles.formGroup}><label className={styles.formLabelSoft}>{t('Isi Konten', 'Content')}</label>
                  <div className={styles.richTextContainer}>
                    <div className={styles.richTextToolbar}><div className={styles.richTextTools}>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('bold', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_bold</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('italic', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_italic</span></button>
                      <button className={styles.toolBtn} type="button" onMouseDown={e => e.preventDefault()} onClick={() => handleFormat('list', v => setCustomForm({...customForm, content: v}), customForm.content || '')}><span className="material-symbols-outlined">format_list_bulleted</span></button>
                    </div></div>
                    <textarea className={styles.richTextarea} placeholder={t('Isi konten untuk bagian ini...', 'Write the content for this section...')} value={customForm.content || ''} onChange={e => setCustomForm({...customForm, content: e.target.value})} rows={4} />
                  </div>
                </div>
              </div>
              <div className={styles.modalFooterSoft}><button className={styles.btnCancelSoft} onClick={() => setCustomModal(null)}>{cvLanguage === 'id' ? 'Batal' : "Cancel"}</button><button className={styles.btnConfirmSoft} onClick={saveCustomForm} disabled={!isCustomFormValid()}>{cvLanguage === 'id' ? 'Simpan' : "Save"}</button></div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
