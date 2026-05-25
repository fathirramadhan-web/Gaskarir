'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { SOFT_SKILLS, HARD_SKILLS, SOFTWARE_SKILLS } from '@/app/cv/builder/skills-data'
import styles from './profile.module.css'

type SkillPickerTarget = 'current' | 'desired'
type SkillTab = 'soft' | 'hard' | 'software'

export default function ProfilePage() {
  const { profile, signOut, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('profil')
  const [internshipExperience, setInternshipExperience] = useState('no')
  
  // Editable form states
  const [level, setLevel] = useState('Fresh Graduate')
  const [education, setEducation] = useState('')
  const [position, setPosition] = useState('Software Engineer')
  const [company, setCompany] = useState('')
  const [industry, setIndustry] = useState('Teknologi & Software')
  const [currentSkills, setCurrentSkills] = useState('')
  const [desiredSkills, setDesiredSkills] = useState('')
  const [skillPickerTarget, setSkillPickerTarget] = useState<SkillPickerTarget | null>(null)
  const [skillTab, setSkillTab] = useState<SkillTab>('soft')
  const [skillSearch, setSkillSearch] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const userName = profile?.full_name || 'User'
  const userEmail = profile?.email || 'user@example.com'

  // Initialize form fields from profile data
  useEffect(() => {
    if (profile) {
      setLevel(profile.experience_level || 'Fresh Graduate')
      setEducation(profile.education || '')
      
      // Parse career_targets string into structured fields
      const targets = profile.career_targets || ''
      const posMatch = targets.match(/Posisi:\s*([^|]+)/)
      const indMatch = targets.match(/Industri:\s*([^|]+)/)
      const compMatch = targets.match(/Perusahaan impian:\s*([^|]+)/)
      if (posMatch) setPosition(posMatch[1].trim())
      if (indMatch) setIndustry(indMatch[1].trim())
      if (compMatch) setCompany(compMatch[1].trim())
      
      // Parse skills array into comma-separated text
      const skills = profile.skills || []
      setCurrentSkills(skills.join(', '))
      setDesiredSkills((profile.desired_skills || []).join(', '))
      
      // Check education for internship info
      if (profile.education?.includes('Pernah magang')) {
        setInternshipExperience('yes')
      }
    }
  }, [profile])

  const splitSkills = (value: string) => value
    .split(',')
    .map(skill => skill.trim())
    .filter(Boolean)

  const mergeSkillText = (value: string, additions: string[]) => {
    const merged: string[] = []
    const seen = new Set<string>()

    for (const skill of [...splitSkills(value), ...additions]) {
      const trimmed = skill.trim()
      const key = trimmed.toLowerCase()
      if (!trimmed || seen.has(key)) continue
      seen.add(key)
      merged.push(trimmed)
    }

    return merged.join(', ')
  }

  const getSkillList = () => {
    const list = skillTab === 'soft'
      ? SOFT_SKILLS
      : skillTab === 'hard'
        ? HARD_SKILLS
        : SOFTWARE_SKILLS

    if (!skillSearch.trim()) return list
    return list.filter(skill => skill.toLowerCase().includes(skillSearch.trim().toLowerCase()))
  }

  const getTargetSkills = () => {
    if (skillPickerTarget === 'desired') return splitSkills(desiredSkills)
    return splitSkills(currentSkills)
  }

  const hasSkill = (skills: string[], skill: string) => (
    skills.some(item => item.toLowerCase() === skill.toLowerCase())
  )

  const openSkillPicker = (target: SkillPickerTarget) => {
    setSkillPickerTarget(target)
    setSkillTab('soft')
    setSkillSearch('')
    setSelectedSkills([])
  }

  const closeSkillPicker = () => {
    setSkillPickerTarget(null)
    setSelectedSkills([])
    setSkillSearch('')
  }

  const toggleSkillSelection = (skill: string) => {
    const existing = hasSkill(getTargetSkills(), skill)
    if (existing) return

    setSelectedSkills(prev => (
      hasSkill(prev, skill)
        ? prev.filter(item => item.toLowerCase() !== skill.toLowerCase())
        : [...prev, skill]
    ))
  }

  const addTypedSkill = () => {
    const typedSkill = skillSearch.trim()
    if (!typedSkill) return

    const alreadyExists = hasSkill([...getTargetSkills(), ...selectedSkills], typedSkill)
    if (!alreadyExists) setSelectedSkills(prev => [...prev, typedSkill])
    setSkillSearch('')
  }

  const confirmSkillPicker = () => {
    if (!skillPickerTarget || selectedSkills.length === 0) {
      closeSkillPicker()
      return
    }

    if (skillPickerTarget === 'desired') {
      setDesiredSkills(prev => mergeSkillText(prev, selectedSkills))
    } else {
      setCurrentSkills(prev => mergeSkillText(prev, selectedSkills))
    }

    closeSkillPicker()
  }

  const removeSkill = (
    value: string,
    skillToRemove: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    setter(splitSkills(value).filter(skill => skill !== skillToRemove).join(', '))
  }

  const renderSkillChips = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const skills = splitSkills(value)
    if (skills.length === 0) return null

    return (
      <div className={styles.skillChips}>
        {skills.map(skill => (
          <span key={skill} className={styles.skillChip}>
            {skill}
            <button
              type="button"
              className={styles.skillChipRemove}
              onClick={() => removeSkill(value, skill, setter)}
              aria-label={`Hapus ${skill}`}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </span>
        ))}
      </div>
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    try {
      // Build career targets string
      const careerTargets = [
        position && `Posisi: ${position}`,
        industry && `Industri: ${industry}`,
        company && `Perusahaan impian: ${company}`,
      ].filter(Boolean).join(' | ')

      // Parse skills from comma-separated text
      const skillsArray = currentSkills
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)

      const desiredSkillsArray = desiredSkills
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)

      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experienceLevel: level,
          education: [
            education,
            internshipExperience === 'yes' ? 'Pernah magang' : '',
          ].filter(Boolean).join(' — '),
          careerTargets,
          skills: skillsArray,
          desiredSkills: desiredSkillsArray,
        }),
      })

      if (!res.ok) throw new Error('Failed to save')
      
      // Refresh profile in context so other pages see updated data
      await refreshProfile()
      
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err) {
      console.error('Failed to save profile:', err)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Mobile Top Bar matching image/riwayat */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #E1DCCD', background: 'var(--bg-surface)' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', marginRight: '1rem', color: 'var(--color-on-background)' }}>arrow_back</span>
        </Link>
        <span style={{ color: 'var(--color-on-surface-variant)', fontSize: '1.125rem', fontFamily: 'var(--font-headline)', fontWeight: 700 }}>Profil</span>
      </div>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Data Profil</h1>
          <p className={styles.subtitle}>
            Kelola informasi personal, target karir, dan kemampuan Anda
          </p>
        </div>

      {/* Tabs */}
      <div className={styles.tabsContainer}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'profil' ? styles.active : styles.inactive}`}
          onClick={() => setActiveTab('profil')}
        >
          Profil
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'akun' ? styles.active : styles.inactive}`}
          onClick={() => setActiveTab('akun')}
        >
          Akun
        </button>
      </div>

      {/* Profil Tab Content */}
      {activeTab === 'profil' && (
        <>
          {/* Informasi Personal */}
          <div className={styles.formCard} style={{ marginBottom: '24px' }}>
            <div className={styles.cardHeader}>
              <div className={`${styles.cardIconWrapper} ${styles.blue}`}>
                <span className="material-symbols-outlined" style={{ color: '#2563EB' }}>person</span>
              </div>
              <h3 className={styles.cardTitle}>Informasi Personal</h3>
            </div>
            
            <div className={styles.inputGroup}>
              <label className={styles.label}>Level Pengalaman</label>
              <div className={styles.selectWrapper}>
                <select 
                  className={styles.select} 
                  value={level} 
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="Fresh Graduate">Fresh Graduate</option>
                  <option value="Junior">Junior (1-3 tahun)</option>
                  <option value="Mid-level">Mid-level (3-5 tahun)</option>
                  <option value="Senior">Senior (5+ tahun)</option>
                </select>
                <span className={`material-symbols-outlined ${styles.selectIcon}`}>expand_more</span>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Bidang Pendidikan</label>
              <input 
                type="text" 
                className={styles.input} 
                placeholder="Contoh: Teknik Informatika, Sistem Informasi" 
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                maxLength={500}
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Pengalaman Magang</label>
              <div className={styles.radioGroup}>
                <button 
                  className={`${styles.radioBtn} ${internshipExperience === 'yes' ? styles.active : styles.inactive}`}
                  onClick={() => setInternshipExperience('yes')}
                >
                  Ya, pernah magang
                </button>
                <button 
                  className={`${styles.radioBtn} ${internshipExperience === 'no' ? styles.active : styles.inactive}`}
                  onClick={() => setInternshipExperience('no')}
                >
                  Belum pernah
                </button>
              </div>
            </div>
          </div>

          {/* Target Karir */}
          <div className={styles.formCard} style={{ marginBottom: '24px' }}>
            <div className={styles.cardHeader}>
              <div className={`${styles.cardIconWrapper} ${styles.green}`}>
                <span className="material-symbols-outlined" style={{ color: '#16A34A' }}>track_changes</span>
              </div>
              <h3 className={styles.cardTitle}>Target Karir</h3>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Posisi yang Diinginkan</label>
              <input 
                type="text" 
                className={styles.input} 
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                maxLength={200}
              />
              <div className={styles.pillsContainer}>
                <span className={styles.pill} onClick={() => setPosition('Software Engineer')} style={{cursor: 'pointer'}}>Software Engineer</span>
                <span className={styles.pill} onClick={() => setPosition('Frontend Developer')} style={{cursor: 'pointer'}}>Frontend Developer</span>
                <span className={styles.pill} onClick={() => setPosition('Backend Developer')} style={{cursor: 'pointer'}}>Backend Developer</span>
                <span className={styles.pill} onClick={() => setPosition('Full Stack Developer')} style={{cursor: 'pointer'}}>Full Stack Developer</span>
                <span className={styles.pill} onClick={() => setPosition('Product Manager')} style={{cursor: 'pointer'}}>Product Manager</span>
                <span className={styles.pill} onClick={() => setPosition('Data Analyst')} style={{cursor: 'pointer'}}>Data Analyst</span>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Perusahaan Target</label>
              <input 
                type="text" 
                className={styles.input} 
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                maxLength={200}
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Industri Target</label>
              <div className={styles.selectWrapper}>
                <select 
                  className={styles.select} 
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                >
                  <option value="Teknologi & Software">Teknologi & Software</option>
                  <option value="Keuangan & Perbankan">Keuangan & Perbankan</option>
                  <option value="Kesehatan">Kesehatan</option>
                </select>
                <span className={`material-symbols-outlined ${styles.selectIcon}`}>expand_more</span>
              </div>
            </div>
          </div>

          {/* Kemampuan */}
          <div className={styles.formCard} style={{ marginBottom: '24px' }}>
            <div className={styles.cardHeader}>
              <div className={`${styles.cardIconWrapper} ${styles.purple}`}>
                <span className="material-symbols-outlined" style={{ color: '#C026D3' }}>work</span>
              </div>
              <h3 className={styles.cardTitle}>Kemampuan</h3>
            </div>

            <div className={styles.inputGroup}>
              <div className={styles.skillHeaderRow}>
                <label className={styles.label}>Kemampuan Saat Ini</label>
                <button
                  type="button"
                  className={styles.addSkillBtn}
                  onClick={() => openSkillPicker('current')}
                >
                  <span className="material-symbols-outlined">add</span>
                  Tambah Skill
                </button>
              </div>
              <textarea 
                className={styles.textarea} 
                value={currentSkills}
                onChange={(e) => setCurrentSkills(e.target.value)}
                maxLength={1000}
              ></textarea>
              <p className={styles.hintText}>Pisahkan dengan koma</p>
              {renderSkillChips(currentSkills, setCurrentSkills)}
            </div>

            <div className={styles.inputGroup}>
              <div className={styles.skillHeaderRow}>
                <label className={styles.label}>Kemampuan yang Ingin Dikuasai</label>
                <button
                  type="button"
                  className={styles.addSkillBtn}
                  onClick={() => openSkillPicker('desired')}
                >
                  <span className="material-symbols-outlined">add</span>
                  Tambah Skill
                </button>
              </div>
              <textarea 
                className={styles.textarea} 
                value={desiredSkills}
                onChange={(e) => setDesiredSkills(e.target.value)}
                maxLength={1000}
              ></textarea>
              <p className={styles.hintText}>Pisahkan dengan koma</p>
              {renderSkillChips(desiredSkills, setDesiredSkills)}
            </div>
          </div>

          <div className={styles.saveWrapper}>
            <button className={styles.saveBtn} onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <span>Menyimpan...</span>
              ) : saveSuccess ? (
                <>
                  <span className="material-symbols-outlined">check</span>
                  Tersimpan!
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">save</span>
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Akun Tab Content */}
      {activeTab === 'akun' && (
        <div className={styles.formCard}>
          <div className={styles.cardHeader}>
            <div className={`${styles.cardIconWrapper} ${styles.blue}`}>
              <span className="material-symbols-outlined" style={{ color: '#2563EB' }}>person</span>
            </div>
            <h3 className={styles.cardTitle}>Informasi Akun</h3>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px', marginBottom: '24px' }}>
            <div style={{ width: '64px', height: '64px', backgroundColor: '#E0E7FF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: '#2563EB', border: '3px solid #000' }}>
              {userName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.25rem', fontWeight: '700' }}>{userName}</h4>
              <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '0.875rem' }}>{userEmail}</p>
              <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '0.75rem', marginTop: '4px' }}>Bergabung: 12 Apr 2024</p>
            </div>
          </div>

          <button 
            style={{ 
              width: '100%', 
              padding: '12px', 
              background: '#fff', 
              border: '3px solid var(--color-error)', 
              color: 'var(--color-error)', 
              fontFamily: 'var(--font-headline)', 
              fontWeight: '700', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '8px',
              cursor: 'pointer'
            }}
            onClick={() => signOut()}
          >
            <span className="material-symbols-outlined">logout</span>
            Keluar dari Akun
          </button>
        </div>
      )}

      {skillPickerTarget && (
        <div className={styles.skillModalOverlay}>
          <div className={styles.skillModal}>
            <div className={styles.skillModalHeader}>
              <div>
                <h2 className={styles.skillModalTitle}>
                  Tambah Skill {skillPickerTarget === 'desired' ? 'yang Ingin Dikuasai' : 'Saat Ini'}
                </h2>
                <p className={styles.skillModalSubtitle}>
                  Pilih dari daftar skill CV Builder atau ketik skill sendiri.
                </p>
              </div>
              <button
                type="button"
                className={styles.skillModalClose}
                onClick={closeSkillPicker}
                aria-label="Tutup tambah skill"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className={styles.skillModalBody}>
              <div className={styles.skillTabGroup}>
                {(['soft', 'hard', 'software'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`${styles.skillTab} ${skillTab === tab ? styles.active : ''}`}
                    onClick={() => setSkillTab(tab)}
                  >
                    <span className="material-symbols-outlined">
                      {tab === 'soft' ? 'psychology' : tab === 'hard' ? 'code' : 'desktop_windows'}
                    </span>
                    {tab === 'soft' ? 'Soft Skill' : tab === 'hard' ? 'Hard Skill' : 'Software'}
                  </button>
                ))}
              </div>

              <div className={styles.skillSearchRow}>
                <div className={styles.skillSearchWrapper}>
                  <span className="material-symbols-outlined">search</span>
                  <input
                    className={styles.skillSearchInput}
                    placeholder="Cari atau ketik skill baru"
                    value={skillSearch}
                    onChange={(e) => setSkillSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTypedSkill()
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  className={styles.addTypedSkillBtn}
                  onClick={addTypedSkill}
                  disabled={!skillSearch.trim()}
                >
                  Tambah
                </button>
              </div>

              {selectedSkills.length > 0 && (
                <div className={styles.selectedSkillBar}>
                  {selectedSkills.map(skill => (
                    <span key={skill} className={styles.selectedSkill}>
                      {skill}
                      <button
                        type="button"
                        onClick={() => setSelectedSkills(prev => prev.filter(item => item !== skill))}
                        aria-label={`Batal pilih ${skill}`}
                      >
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className={styles.skillPickerCount}>
                Daftar skill ({getSkillList().length})
              </div>
              <div className={styles.skillPickerGrid}>
                {getSkillList().map(skill => {
                  const isAlreadyAdded = hasSkill(getTargetSkills(), skill)
                  const isSelected = hasSkill(selectedSkills, skill)

                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`${styles.skillOption} ${isSelected ? styles.selected : ''} ${isAlreadyAdded ? styles.disabled : ''}`}
                      onClick={() => toggleSkillSelection(skill)}
                      disabled={isAlreadyAdded}
                    >
                      {skill}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className={styles.skillModalFooter}>
              <button type="button" className={styles.skillCancelBtn} onClick={closeSkillPicker}>
                Batal
              </button>
              <button type="button" className={styles.skillConfirmBtn} onClick={confirmSkillPicker}>
                Tambahkan {selectedSkills.length > 0 ? `(${selectedSkills.length})` : ''}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
    </div>
  )
}
