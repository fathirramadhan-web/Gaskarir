'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './onboarding.module.css'

const WORK_EXPERIENCES = [
  { id: 'fresh', title: 'Fresh Graduate', desc: 'Baru lulus kuliah' },
  { id: 'junior', title: 'Junior', desc: '1-3 tahun pengalaman' },
  { id: 'senior', title: 'Senior', desc: '3-7 tahun pengalaman' },
  { id: 'manager', title: 'Manager', desc: '5+ tahun pengalaman' },
  { id: 'director', title: 'Director', desc: '10+ tahun pengalaman' },
]

const STUDY_FIELDS = [
  { id: 'ti', label: 'Teknik Informatika' },
  { id: 'bisnis', label: 'Bisnis/Manajemen' },
  { id: 'teknik', label: 'Teknik' },
  { id: 'desain', label: 'Desain' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'psikologi', label: 'Psikologi' },
  { id: 'komunikasi', label: 'Komunikasi' },
  { id: 'lainnya', label: 'Lainnya' },
]

const TARGET_POSITIONS = [
  { id: 'se', label: 'Software Engineer' },
  { id: 'da', label: 'Data Analyst' },
  { id: 'pm', label: 'Product Manager' },
  { id: 'ms', label: 'Marketing Specialist' },
  { id: 'sales', label: 'Sales Executive' },
  { id: 'hr', label: 'HR Specialist' },
  { id: 'ba', label: 'Business Analyst' },
  { id: 'ui', label: 'UI/UX Designer' },
  { id: 'projm', label: 'Project Manager' },
  { id: 'lainnya', label: 'Lainnya' },
]

const TARGET_INDUSTRIES = [
  { id: 'technology', label: 'Technology' },
  { id: 'finance', label: 'Finance' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'education', label: 'Education' },
  { id: 'retail', label: 'Retail' },
  { id: 'manufacturing', label: 'Manufacturing' },
  { id: 'consulting', label: 'Consulting' },
  { id: 'government', label: 'Government' },
]

const COMPANIES = [
  { id: 'google', label: 'Google' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'amazon', label: 'Amazon' },
  { id: 'tokopedia', label: 'Tokopedia' },
  { id: 'gojek', label: 'Gojek' },
  { id: 'shopee', label: 'Shopee' },
  { id: 'traveloka', label: 'Traveloka' },
  { id: 'bukalapak', label: 'Bukalapak' },
]

const SKILLS = [
  { id: 'komunikasi', label: 'Komunikasi' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'problem_solving', label: 'Problem Solving' },
  { id: 'teamwork', label: 'Teamwork' },
  { id: 'pm', label: 'Project Management' },
  { id: 'da', label: 'Data Analysis' },
  { id: 'prog', label: 'Programming' },
  { id: 'design', label: 'Design' },
  { id: 'sales', label: 'Sales' },
  { id: 'marketing', label: 'Marketing' },
]

const INTERVIEW_PREFERENCES = [
  { id: 'behavioral', title: 'Behavioral', desc: 'Pertanyaan situasional' },
  { id: 'technical', title: 'Technical', desc: 'Keahlian teknis' },
  { id: 'case_study', title: 'Case Study', desc: 'Analisis kasus' },
  { id: 'presentation', title: 'Presentation', desc: 'Presentasi ide' },
]

const FLOATING_PILLS = [
  { text: 'Finance', color: styles.pink, top: '0%', left: '10%', rotate: '-5deg' },
  { text: 'Customer Support', color: styles.purple, top: '5%', right: '0%', rotate: '10deg' },
  { text: 'Development', color: styles.blue, top: '22%', left: '0%', rotate: '-8deg' },
  { text: 'Sales', color: styles.yellow, top: '28%', right: '30%', rotate: '5deg' },
  { text: 'Construction', color: styles.pink, top: '44%', left: '5%', rotate: '-12deg' },
  { text: 'Teacher', color: styles.pink, top: '48%', right: '5%', rotate: '8deg' },
  { text: 'Marketing', color: styles.purple, top: '65%', left: '15%', rotate: '-5deg' },
  { text: 'Technology', color: styles.blue, top: '68%', right: '0%', rotate: '-8deg' },
  { text: 'Manufaktur', color: styles.pink, top: '85%', left: '0%', rotate: '10deg' },
  { text: 'Human Resources', color: styles.yellow, top: '88%', right: '5%', rotate: '3deg' },
]

export default function OnboardingPage() {
  const router = useRouter()
  // Steps 0 to 6
  // 0: Intro, 1: Pengalaman Kerja, 2: Latar Belakang, 3: Target Posisi, 4: Target Industri, 5: Kemampuan, 6: Preferensi Latihan
  const [step, setStep] = useState(0)
  const totalSteps = 6

  // Form State
  const [workExperience, setWorkExperience] = useState('')
  const [studyField, setStudyField] = useState('')
  const [internship, setInternship] = useState('')
  const [targetPositions, setTargetPositions] = useState('')
  const [dreamCompanySelection, setDreamCompanySelection] = useState<string>('')
  const [targetIndustries, setTargetIndustries] = useState('')
  const [masteredSkills, setMasteredSkills] = useState<string[]>([])
  const [developSkills, setDevelopSkills] = useState<string[]>([])
  const [interviewPref, setInterviewPref] = useState('')

  const [saving, setSaving] = useState(false)
  const [stepError, setStepError] = useState('')

  const handleNext = async () => {
    setStepError('')

    // Per-step validation
    if (step === 1 && !workExperience) {
      setStepError('Pilih salah satu level pengalaman kerja')
      return
    }
    if (step === 2 && !studyField) {
      setStepError('Pilih satu bidang studi')
      return
    }
    if (step === 3 && !targetPositions) {
      setStepError('Pilih satu target posisi')
      return
    }
    if (step === 4 && !targetIndustries) {
      setStepError('Pilih satu target industri')
      return
    }
    if (step === 5 && masteredSkills.length === 0 && developSkills.length === 0) {
      setStepError('Pilih minimal satu kemampuan')
      return
    }
    if (step === 6 && !interviewPref) {
      setStepError('Pilih preferensi jenis latihan')
      return
    }

    if (step < totalSteps) { 
      setStep(step + 1)
    } else {
      // Final step: save onboarding data to database
      setSaving(true)
      try {
        // Map SKILLS IDs to labels for readability in the database
        const skillLabels = [...masteredSkills, ...developSkills]
          .map(id => SKILLS.find(s => s.id === id)?.label)
          .filter(Boolean) as string[]

        // Map study field IDs to labels
        const educationLabels = STUDY_FIELDS.find(f => f.id === studyField)?.label || ''

        // Map target positions to labels
        const targetLabels = TARGET_POSITIONS.find(p => p.id === targetPositions)?.label || ''

        // Map target industries to labels
        const industryLabels = TARGET_INDUSTRIES.find(i => i.id === targetIndustries)?.label || ''

        // Build career targets string
        const careerTargetsStr = [
          targetLabels && `Posisi: ${targetLabels}`,
          industryLabels && `Industri: ${industryLabels}`,
          dreamCompanySelection && `Perusahaan impian: ${dreamCompanySelection}`,
          interviewPref && `Preferensi latihan: ${interviewPref}`,
        ].filter(Boolean).join(' | ')

        await fetch('/api/onboarding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            experienceLevel: workExperience || 'junior',
            education: [
              educationLabels,
              internship === 'ada' ? 'Pernah magang' : internship === 'belum' ? 'Belum pernah magang' : '',
            ].filter(Boolean).join(' — '),
            careerTargets: careerTargetsStr,
            skills: skillLabels,
          }),
        })
      } catch (err) {
        console.error('Failed to save onboarding data:', err)
      }
      setSaving(false)
      router.push('/dashboard')
    }
  }

  const handleSkip = async () => {
    setSaving(true)
    try {
      await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skip: true }),
      })
    } catch (err) {
      console.error('Failed to skip onboarding:', err)
    }
    setSaving(false)
    router.push('/dashboard')
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const toggleArrayItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, array: string[], item: string) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item))
    } else {
      setter([...array, item])
    }
  }

  return (
    <div className={styles.page}>
      {/* ─── Top Navigation & Progress ─── */}
      {step > 0 && (
        <div className={styles.topBar}>
          <div className={styles.progressContainer}>
            <span>Langkah {step} dari {totalSteps}</span>
            <button className={styles.skipBtn} onClick={handleSkip} disabled={saving}>
              Lewati
            </button>
          </div>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}

      {step === 0 ? (
        <div className={styles.introScreen}>
          <h1 className={styles.introTitle}>Latihan wawancara di personalisasi</h1>
          <p className={styles.introSubtitle}>
            Agar kamu dapat simulasi dan feedback yang pas buat pekerjaan yang kamu mau!
          </p>

          <div className={styles.pillsContainer}>
            {FLOATING_PILLS.map((pill, idx) => (
              <div 
                key={idx} 
                className={`${styles.floatingPill} ${pill.color}`}
                style={{ 
                  top: pill.top, 
                  left: pill.left, 
                  right: pill.right, 
                  transform: `rotate(${pill.rotate})` 
                }}
              >
                {pill.text}
              </div>
            ))}
          </div>

          <div className={styles.introBottomNav}>
            <button className={styles.btnNantiAja} onClick={handleSkip} disabled={saving}>
              Nanti Aja
            </button>
            <button className={styles.btnPersonalisasi} onClick={() => setStep(1)}>
              Personalisasi
            </button>
          </div>
        </div>
      ) : (
      <div className={styles.contentWrapper}>
        {/* ─── Shared Header ─── */}
        <div className={styles.header}>
          {step === 1 && (
            <>
              <h1 className={styles.title}>Pengalaman Kerja</h1>
              <p className={styles.subtitle}>Berapa lama pengalaman kerja kamu?</p>
            </>
          )}
          {step === 2 && (
            <>
              <h1 className={styles.title}>Latar Belakang</h1>
              <p className={styles.subtitle}>Ceritakan tentang pendidikan dan pengalaman kamu</p>
            </>
          )}
          {step === 3 && (
            <>
              <h1 className={styles.title}>Target Posisi</h1>
              <p className={styles.subtitle}>Posisi apa yang kamu inginkan?</p>
            </>
          )}
          {step === 4 && (
            <>
              <h1 className={styles.title}>Target Industri</h1>
              <p className={styles.subtitle}>Industri mana yang kamu tuju?</p>
            </>
          )}
          {step === 5 && (
            <>
              <h1 className={styles.title}>Kemampuan</h1>
              <p className={styles.subtitle}>Kemampuan apa yang kamu kuasai?</p>
            </>
          )}
          {step === 6 && (
            <>
              <h1 className={styles.title}>Preferensi Latihan</h1>
              <p className={styles.subtitle}>Jenis latihan wawancara yang kamu inginkan</p>
            </>
          )}
        </div>

        {/* ─── Form Content ─── */}
        <div className={styles.formBox}>

          {stepError && (
            <div style={{ background: '#fef2f2', border: '2px solid #ef4444', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#dc2626', fontSize: '0.875rem', fontWeight: 700 }}>
              {stepError}
            </div>
          )}
          
          {/* STEP 1: Pengalaman Kerja */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {WORK_EXPERIENCES.map((exp) => {
                const isSelected = workExperience === exp.id
                return (
                  <div 
                    key={exp.id} 
                    className={`${styles.neoCard} ${isSelected ? styles.neoCardSelected : ''}`}
                    onClick={() => setWorkExperience(exp.id)}
                  >
                    <div>
                      <div className={styles.optionTitle}>{exp.title}</div>
                      <div className={styles.optionDesc}>{exp.desc}</div>
                    </div>
                    <div className={`${styles.radioCircle} ${isSelected ? styles.radioCircleSelected : ''}`}>
                      {isSelected && <div className={styles.radioInner} />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* STEP 2: Latar Belakang */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <h3 className={styles.sectionTitle}>Bidang studi kamu</h3>
                <div className={styles.neoPillGrid}>
                  {STUDY_FIELDS.map((field) => {
                    const isSelected = studyField === field.id
                    return (
                      <div
                        key={field.id}
                        onClick={() => setStudyField(field.id)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {field.label}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <h3 className={styles.sectionTitle}>Pengalaman magang/internship</h3>
                <div className={styles.neoSplitGrid}>
                  <div 
                    className={`${styles.neoSplitCard} ${internship === 'ada' ? styles.neoSplitCardSelected : ''}`}
                    onClick={() => setInternship('ada')}
                  >
                    <div className={styles.splitTitle}>Ada</div>
                    <div className={styles.splitDesc}>Pernah magang</div>
                  </div>
                  <div 
                    className={`${styles.neoSplitCard} ${internship === 'belum' ? styles.neoSplitCardSelected : ''}`}
                    onClick={() => setInternship('belum')}
                  >
                    <div className={styles.splitTitle}>Belum</div>
                    <div className={styles.splitDesc}>Belum pernah</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Target Posisi */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <h3 className={styles.sectionTitle}>Posisi yang diinginkan</h3>
                <div className={styles.neoPillGrid}>
                  {TARGET_POSITIONS.map((pos) => {
                    const isSelected = targetPositions === pos.id
                    return (
                      <div
                        key={pos.id}
                        onClick={() => setTargetPositions(pos.id)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {pos.label}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <h3 className={styles.sectionTitle}>Perusahaan impian (opsional)</h3>
                <div className={styles.neoPillGrid}>
                  {COMPANIES.map((company) => {
                    const isSelected = dreamCompanySelection === company.label
                    return (
                      <div
                        key={company.id}
                        onClick={() => setDreamCompanySelection(company.label)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {company.label}
                      </div>
                    )
                  })}
                </div>
                <div className={styles.customInputContainer}>
                  <input 
                    type="text" 
                    className={styles.neoInput} 
                    placeholder="Ketik nama perusahaan..."
                    value={dreamCompanySelection}
                    onChange={(e) => setDreamCompanySelection(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Target Industri */}
          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <h3 className={styles.sectionTitle}>Pilih industri yang kamu tuju</h3>
                <div className={styles.neoPillGrid}>
                  {TARGET_INDUSTRIES.map((ind) => {
                    const isSelected = targetIndustries === ind.id
                    return (
                      <div
                        key={ind.id}
                        onClick={() => setTargetIndustries(ind.id)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {ind.label}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Kemampuan */}
          {step === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <h3 className={styles.sectionTitle}>Kemampuan yang sudah dikuasai</h3>
                <div className={styles.neoPillGrid}>
                  {SKILLS.map((skill) => {
                    const isSelected = masteredSkills.includes(skill.id)
                    return (
                      <div
                        key={`master-${skill.id}`}
                        onClick={() => toggleArrayItem(setMasteredSkills, masteredSkills, skill.id)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {skill.label}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <h3 className={styles.sectionTitle}>Kemampuan yang ingin dikembangkan</h3>
                <div className={styles.neoPillGrid}>
                  {SKILLS.map((skill) => {
                    const isSelected = developSkills.includes(skill.id)
                    return (
                      <div
                        key={`dev-${skill.id}`}
                        onClick={() => toggleArrayItem(setDevelopSkills, developSkills, skill.id)}
                        className={`${styles.neoPill} ${isSelected ? styles.neoPillSelected : ''}`}
                      >
                        {skill.label}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Preferensi Latihan */}
          {step === 6 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {INTERVIEW_PREFERENCES.map((pref) => {
                const isSelected = interviewPref === pref.id
                return (
                  <div 
                    key={pref.id} 
                    className={`${styles.neoCard} ${isSelected ? styles.neoCardSelected : ''}`}
                    onClick={() => setInterviewPref(pref.id)}
                  >
                    <div>
                      <div className={styles.optionTitle}>{pref.title}</div>
                      <div className={styles.optionDesc}>{pref.desc}</div>
                    </div>
                    <div className={`${styles.radioCircle} ${isSelected ? styles.radioCircleSelected : ''}`}>
                      {isSelected && <div className={styles.radioInner} />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

        </div>

        {/* ─── Bottom Navigation ─── */}
        <div className={styles.bottomNav}>
          {step > 1 ? (
            <button className={styles.btnBack} onClick={handleBack}>
              Kembali
            </button>
          ) : <div />}
          <button className={styles.btnNext} onClick={handleNext} disabled={saving}>
            {saving ? 'Menyimpan...' : step === totalSteps ? 'Selesai' : 'Lanjutkan'}
          </button>
        </div>

      </div>
      )}
    </div>
  )
}
