'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useInterviews } from '@/hooks/use-api'
import styles from './setup.module.css'

const STEPS = [
  { id: 1, title: 'Upload CV', icon: 'description', status: 'Opsional' },
  { id: 2, title: 'Info Lowongan', icon: 'domain', status: 'Kerja' },
  { id: 3, title: 'Persona', icon: 'person_search', status: 'Pewawancara' },
  { id: 4, title: 'Tahapan', icon: 'explore', status: 'Wawancara' },
]

export default function SetupWizardPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  
  // Step 1 State
  const [cvSkipped, setCvSkipped] = useState(false)
  
  // Step 2 State
  const [jobTab, setJobTab] = useState<'baru' | 'tersimpan'>('baru')
  const [jobInputType, setJobInputType] = useState<'photo' | 'manual'>('manual')
  const [jobManualText, setJobManualText] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [industry, setIndustry] = useState('technology')
  const [selectedSavedJob, setSelectedSavedJob] = useState<string | null>(null)
  
  // Step 3 State
  const [tahapWawancara, setTahapWawancara] = useState<'hr' | 'user'>('hr')
  const [gayaWawancara, setGayaWawancara] = useState<'santai' | 'profesional' | 'teknis'>('profesional')
  const [bahasaWawancara, setBahasaWawancara] = useState<'id' | 'en'>('id')
  const [personaGenerated, setPersonaGenerated] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [createdInterviewId, setCreatedInterviewId] = useState<string | null>(null)
  
  // Data
  const { data: apiInterviews } = useInterviews()
  const savedJobs = apiInterviews || []

  const handleNextStep = () => {
    if (step < 4) setStep(step + 1)
  }

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1)
      if (step === 2) setCvSkipped(false) // Reset skip on back
    }
  }

  const handleSkipCV = () => {
    setCvSkipped(true)
    setStep(2)
  }

  const handleGenerateAI = async () => {
    setIsGenerating(true)
    try {
      const selectedJob = savedJobs.find(j => j.id === selectedSavedJob)
      const payload = {
        jobTitle: jobTab === 'baru' ? jobTitle : (selectedJob?.job_title || 'Unknown Role'),
        industry: jobTab === 'baru' ? industry : (selectedJob?.industry || 'technology'),
        companyName: jobTab === 'baru' ? '' : (selectedJob?.company_name || ''),
        interviewType: tahapWawancara === 'user' ? 'technical' : 'behavioral',
        questionCount: gayaWawancara === 'santai' ? 3 : gayaWawancara === 'profesional' ? 5 : 7,
      }

      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const js = await res.json()
      
      if (js.data) {
        setCreatedInterviewId(js.data.id)
        // Generate questions
        await fetch(`/api/interviews/${js.data.id}/questions`, { method: 'POST' })
        setPersonaGenerated(true)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleStartInterview = () => {
    if (createdInterviewId) {
      router.push(`/interview/${createdInterviewId}`)
    } else {
      router.push('/dashboard')
    }
  }

  // Active validation logic
  const canNextStep2 = jobTab === 'baru' ? (jobTitle.length > 2) : selectedSavedJob !== null;
  const canNextStep3 = personaGenerated;

  return (
    <div className={styles.page}>
      {step < 4 && (
        <nav className={styles.topBar}>
          <div className={styles.title}>Persiapan Wawancara</div>
          <Link href="/dashboard" className={styles.closeBtn}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
          </Link>
        </nav>
      )}
      {step === 4 && (
        <nav className={styles.topBarReview}>
          <button className={styles.backHoverBtn} onClick={handlePrevStep}>
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className={styles.title}>Sesi Wawancara</div>
        </nav>
      )}

      <div className={styles.container}>
        {/* Timeline Header */}
        {step < 4 && (
          <div className={styles.timeline}>
            <div className={styles.timelineLine} />
            <div 
              className={styles.timelineActiveLine} 
              style={{ width: `${(step - 1) * 33.33}%` }}
            />
            {STEPS.map((s, i) => {
              const isPast = step > s.id;
              const isCurrent = step === s.id;
              let circleClass = styles.stepCircle;
              let subLabel = s.status;
              let iconOrNum: React.ReactNode = <span className="material-symbols-outlined">{s.icon}</span>;
              
              if (isCurrent) {
                circleClass = `${styles.stepCircle} ${styles.stepCircleActive}`;
              } else if (isPast) {
                if (s.id === 1 && cvSkipped) {
                  circleClass = `${styles.stepCircle} ${styles.stepCircleSkipped}`;
                  iconOrNum = <span className="material-symbols-outlined" style={{ color: 'var(--color-error)'}}>close</span>;
                  subLabel = 'Dilewati';
                 } else {
                  circleClass = `${styles.stepCircle} ${styles.stepCircleDone}`;
                  iconOrNum = <span className="material-symbols-outlined" style={{ color: '#000'}}>check</span>;
                }
              }

              return (
                <div key={s.id} className={styles.stepItem}>
                  <div className={circleClass} style={isCurrent ? { boxShadow: '0 0 0 4px #fef08a' } : {}}>
                    {iconOrNum}
                  </div>
                  <div className={`${styles.stepLabel} ${isCurrent ? styles.stepLabelActive : ''}`}>
                    <div>{s.title}</div>
                    {subLabel === 'Dilewati' ? (
                      <div className={styles.stepSublabelSkipped}>{subLabel}</div>
                    ) : (
                      <div>{subLabel}</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Step 1: Upload CV */}
        {step === 1 && (
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Upload CV atau Foto CV</h2>
            </div>
            
            <div className={styles.uploadBox}>
              <span className={`material-symbols-outlined ${styles.uploadIcon}`}>upload</span>
              <div className={styles.uploadTitle}>Upload CV</div>
              <div className={styles.uploadDesc}>
                PDF, DOCX, atau foto/screenshot CV (PNG, JPG) • Maksimal 5MB
                <div className={styles.uploadLink} style={{ marginTop: '0.5rem' }}>Pilih beberapa file untuk upload batch</div>
              </div>
              <button className={styles.uploadBtn}>Pilih File (atau Beberapa File)</button>
            </div>

            <div className={styles.bottomNav} style={{ flexDirection: 'column' }}>
              <button className={styles.btnSkip} onClick={handleSkipCV}>Lewati langkah ini</button>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>Kembali</button>
                <button className={styles.btnNext} disabled>Berikutnya</button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Info Lowongan */}
        {step === 2 && (
          <div>
            <div className={styles.tabs}>
              <div 
                className={`${styles.tab} ${jobTab === 'baru' ? styles.tabActive : styles.tabInactive}`}
                onClick={() => setJobTab('baru')}
              >
                Lowongan Baru
              </div>
              <div 
                className={`${styles.tab} ${jobTab === 'tersimpan' ? styles.tabActive : styles.tabInactive}`}
                onClick={() => setJobTab('tersimpan')}
              >
                Tersimpan
              </div>
            </div>

            {jobTab === 'baru' && (
              <div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Posisi Job</label>
                  <input 
                    type="text" 
                    value={jobTitle} 
                    onChange={e => setJobTitle(e.target.value)}
                    placeholder="e.g. Backend Developer"
                    style={{ width: '100%', padding: '0.75rem', border: '2px solid #000', borderRadius: '4px', fontFamily: 'inherit' }}
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Industri</label>
                  <select 
                    value={industry} 
                    onChange={e => setIndustry(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', border: '2px solid #000', borderRadius: '4px', fontFamily: 'inherit' }}
                  >
                    {['technology', 'finance', 'healthcare', 'education', 'creative', 'legal', 'engineering', 'marketing', 'hospitality', 'other'].map(ind => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div 
                  className={`${styles.neoCardOutline} ${jobInputType === 'photo' ? styles.neoCardOutlineActive : ''}`}
                >
                  <div className={styles.neoCardHeader} onClick={() => setJobInputType('photo')}>
                    <div>
                      <div className={styles.neoCardTitle}>Pake Foto / Screenshot</div>
                      <div className={styles.neoCardDesc}>Ambil foto atau screenshot lowongan kerja impianmu dari platform apapun!</div>
                    </div>
                    <div className={`${styles.radioCircle} ${jobInputType === 'photo' ? styles.radioCircleActive : ''}`}>
                      {jobInputType === 'photo' && <div className={styles.radioInner} />}
                    </div>
                  </div>
                  
                  {jobInputType === 'photo' && (
                    <div className={styles.uploadBox} style={{ margin: 0, padding: '2rem 1rem', background: '#f9fafb' }}>
                      <span className={`material-symbols-outlined ${styles.uploadIcon}`}>upload</span>
                      <div className={styles.uploadTitle}>Upload Lowongan</div>
                      <div className={styles.uploadDesc}>DOC, PDF, PNG, JPG Max 5MB</div>
                      <button className={styles.btnSecondary}>Pilih File Disini</button>
                    </div>
                  )}
                </div>

                <div 
                  className={`${styles.neoCardOutline} ${jobInputType === 'manual' ? styles.neoCardOutlineActive : ''}`}
                >
                  <div className={styles.neoCardHeader} onClick={() => setJobInputType('manual')}>
                    <div>
                      <div className={styles.neoCardTitle}>Copas / Ketik Manual</div>
                      <div className={styles.neoCardDesc}>Copas atau ketik manual detail lowongan kerja impianmu!</div>
                    </div>
                    <div className={`${styles.radioCircle} ${jobInputType === 'manual' ? styles.radioCircleActive : ''}`}>
                      {jobInputType === 'manual' && <div className={styles.radioInner} />}
                    </div>
                  </div>

                  {jobInputType === 'manual' && (
                    <div style={{ marginTop: '1rem' }}>
                      <button className={styles.btnSecondary} style={{ marginBottom: '1rem' }} onClick={() => setJobManualText('[JUDUL POSISI] - [NAMA PERUSAHAAN]\nLokasi: [KOTA], [TIPE PEKERJAAN]\n\nDeskripsi:\n[DESKRIPSI SINGKAT]\n\nRequirements:\n- [REQUIREMENT 1]')}>
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>description</span>
                        Pakai Template
                      </button>
                      <textarea 
                        className={styles.neoTextarea}
                        placeholder="Ketik detail lowongan di sini..."
                        value={jobManualText}
                        onChange={(e) => setJobManualText(e.target.value)}
                      />
                    </div>
                  )}
                </div>
                
                {/* Simulated Analisis Lowongan button (non-functional for demo layout) */}
                <button className={`${styles.btnNext} ${styles.btnNextActive}`} style={{ width: '100%', marginBottom: '1rem' }}>Analisis Lowongan</button>
              </div>
            )}

            {jobTab === 'tersimpan' && (
              <div>
                {savedJobs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#6b7280' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '3rem', opacity: 0.5, marginBottom: '1rem' }}>work</span>
                    <div>Belum ada riwayat wawancara</div>
                    <div style={{ fontSize: '0.875rem' }}>Buat wawancara baru untuk menyimpannya</div>
                  </div>
                ) : (
                  savedJobs.map(job => (
                    <div 
                      key={job.id} 
                      className={`${styles.jobSavedCard} ${selectedSavedJob === job.id ? styles.jobSavedCardActive : ''}`}
                    >
                      <div className={styles.jobTitleRow}>
                        <div className={styles.jobTitle}>{job.job_title}</div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span className="material-symbols-outlined" style={{ color: 'var(--color-error)' }}>delete</span>
                          <div className={`${styles.radioCircle} ${selectedSavedJob === job.id ? styles.radioCircleActive : ''}`} onClick={() => setSelectedSavedJob(job.id)}>
                            {selectedSavedJob === job.id && <div className={styles.radioInner} />}
                          </div>
                        </div>
                      </div>
                      <div className={styles.jobCompany}>{job.company_name || 'Tidak ada perusahaan'}</div>
                      
                      <div className={styles.jobMetaGrid}>
                        <div>
                          <div className={styles.jobMetaLabel}>Industri:</div>
                          <div style={{ fontWeight: 700, color: '#000'}}>{job.industry}</div>
                        </div>
                        <div>
                          <div className={styles.jobMetaLabel}>Status:</div>
                          <div style={{ fontWeight: 700, color: '#000'}}>{job.status}</div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#6b7280', marginBottom: '1rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>schedule</span> {new Date(job.created_at).toLocaleDateString()}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>help</span> {job.question_count} Pertanyaan</span>
                      </div>
                      
                      {selectedSavedJob === job.id ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                           <button className={styles.btnBlackWide} style={{ margin: 0, width: 'auto', padding: '0.5rem 4rem' }}>Dipilih</button>
                           <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>Sembunyikan Detail ▼</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                           <button className={styles.btnSecondary} onClick={() => setSelectedSavedJob(job.id)} style={{ width: '100%', justifyContent: 'center' }}>Pilih Lowongan Ini</button>
                           <span style={{ fontSize: '0.75rem', fontWeight: 700, marginLeft: '1rem', whiteSpace: 'nowrap' }}>Lihat Detail {'>'}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            <div className={styles.bottomNav}>
              <button className={styles.btnBack} onClick={handlePrevStep}>Kembali</button>
              <button 
                disabled={!canNextStep2} 
                className={`${styles.btnNext} ${canNextStep2 ? styles.btnNextActive : ''}`} 
                onClick={handleNextStep}
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Persona Pewawancara */}
        {step === 3 && (
          <div>
            {/* Top Cards */}
            <div className={styles.grid2} style={{ marginBottom: '2rem' }}>
              <div className={styles.jobSavedCard} style={{ margin: 0, padding: '1rem' }}>
                <div style={{ color: 'var(--color-blue-400)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>work</span> Lowongan Terpilih
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#000' }}>
                  {jobTab === 'baru' ? (jobTitle || 'Belum Diisi') : savedJobs.find(j => j.id === selectedSavedJob)?.job_title}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {jobTab === 'baru' ? industry : savedJobs.find(j => j.id === selectedSavedJob)?.industry}
                </div>
              </div>
              <div className={styles.warningBox}>
                 <span className="material-symbols-outlined" style={{ color: '#d97706'}}>warning</span>
                 CV tidak tersedia
              </div>
            </div>

            <div className={styles.sectionBlock}>
              <div className={styles.sectionLabel}>Tahap Wawancara</div>
              <div className={styles.grid2}>
                <div className={`${styles.choiceBox} ${tahapWawancara === 'hr' ? styles.choiceBoxActive : ''}`} onClick={() => setTahapWawancara('hr')}>
                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                     <span className={`material-symbols-outlined ${styles.choiceIcon}`} style={{ marginBottom: '0.5rem'}}>group</span>
                     <div className={styles.choiceTitle}>HR Interview</div>
                     <div className={styles.choiceDesc}>Behavioral & soft skills</div>
                   </div>
                </div>
                <div className={`${styles.choiceBox} ${tahapWawancara === 'user' ? styles.choiceBoxActive : ''}`} onClick={() => setTahapWawancara('user')}>
                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                     <span className={`material-symbols-outlined ${styles.choiceIcon}`} style={{ marginBottom: '0.5rem', color: '#9ca3af'}}>work_outline</span>
                     <div className={styles.choiceTitle}>User Interview</div>
                     <div className={styles.choiceDesc}>Technical & hard skills</div>
                   </div>
                </div>
              </div>
            </div>

            <div className={styles.sectionBlock}>
              <div className={styles.sectionLabel}>Gaya Wawancara</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className={`${styles.choiceBox} ${gayaWawancara === 'santai' ? styles.choiceBoxActive : ''}`} onClick={() => setGayaWawancara('santai')}>
                  <span className="material-symbols-outlined" style={{ color: '#10b981' }}>coffee</span>
                  <div className={styles.choiceContent}>
                    <span className={styles.choiceTitle}>Latihan Santai</span> <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Mudah</span>
                  </div>
                  <div className={`${styles.radioCircle} ${gayaWawancara === 'santai' ? styles.radioCircleActive : ''}`}>
                    {gayaWawancara === 'santai' && <div className={styles.radioInner} />}
                  </div>
                </div>
                
                <div className={`${styles.choiceBox} ${gayaWawancara === 'profesional' ? styles.choiceBoxActive : ''}`} onClick={() => setGayaWawancara('profesional')}>
                  <span className="material-symbols-outlined" style={{ color: '#3b82f6' }}>ads_click</span>
                  <div className={styles.choiceContent}>
                    <span className={styles.choiceTitle}>Simulasi Profesional</span> <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Sedang</span>
                  </div>
                  <div className={`${styles.radioCircle} ${gayaWawancara === 'profesional' ? styles.radioCircleActive : ''}`}>
                    {gayaWawancara === 'profesional' && <div className={styles.radioInner} />}
                  </div>
                </div>

                <div className={`${styles.choiceBox} ${gayaWawancara === 'teknis' ? styles.choiceBoxActive : ''}`} onClick={() => setGayaWawancara('teknis')}>
                  <span className="material-symbols-outlined" style={{ color: '#a855f7' }}>code</span>
                  <div className={styles.choiceContent}>
                    <span className={styles.choiceTitle}>Tantangan Teknis</span> <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Sulit</span>
                  </div>
                  <div className={`${styles.radioCircle} ${gayaWawancara === 'teknis' ? styles.radioCircleActive : ''}`}>
                    {gayaWawancara === 'teknis' && <div className={styles.radioInner} />}
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.sectionBlock}>
               <div className={styles.sectionLabel}>Bahasa Wawancara</div>
               <div className={styles.grid2}>
                 <div className={`${styles.choiceBox} ${bahasaWawancara === 'id' ? styles.choiceBoxActive : ''}`} onClick={() => setBahasaWawancara('id')}>
                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '1rem 0' }}>
                     <div style={{ fontSize: '2rem', marginBottom: '0.5rem'}}>🇮🇩</div>
                     <div className={styles.choiceTitle}>Bahasa Indonesia</div>
                     <div className={styles.choiceDesc}>Wawancara dalam bahasa indonesia</div>
                   </div>
                 </div>
                 <div className={`${styles.choiceBox} ${bahasaWawancara === 'en' ? styles.choiceBoxActive : ''}`} onClick={() => setBahasaWawancara('en')}>
                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '1rem 0' }}>
                     <div style={{ fontSize: '2rem', marginBottom: '0.5rem'}}>🇬🇧</div>
                     <div className={styles.choiceTitle}>English</div>
                     <div className={styles.choiceDesc}>Interview in English</div>
                   </div>
                 </div>
               </div>
            </div>
            
            {personaGenerated ? (
               <div style={{ border: '2px solid #10b981', background: '#ecfdf5', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#a7f3d0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <span className="material-symbols-outlined" style={{ color: '#047857' }}>person</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: '#000' }}>Ibu Ratna Sari</div>
                      <div style={{ fontSize: '0.875rem', color: '#374151' }}>Manajer HRD di SpeedHunt</div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>42 tahun</div>
                    </div>
                 </div>
                 <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem'}}>Contoh Pertanyaan:</p>
                 <div style={{ fontStyle: 'italic', color: '#374151', marginBottom: '1.5rem' }}>
                   "Karena CV tidak tersedia, mari ceritakan pengalaman Anda yang paling relevan dengan posisi Backend Developer di industri asuransi."
                 </div>
                 <div className={`${styles.successBox} ${styles.successBoxCol}`} style={{ margin: 0 }}>
                    <span className="material-symbols-outlined" style={{ color: '#10b981', fontSize: '2rem' }}>check_circle</span>
                    <div style={{ fontWeight: 700 }}>Pewawancara berhasil dibuat!</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280'}}>Melanjutkan ke tahap review...</div>
                 </div>
               </div>
            ) : (
               <button 
                 className={styles.btnBlackWide} 
                 onClick={handleGenerateAI}
                 disabled={isGenerating}
               >
                 {isGenerating ? 'Membuat Persona...' : '✨ Buat Pewawancara AI'}
               </button>
            )}

            <div className={styles.bottomNav} style={{ marginTop: 0 }}>
              <button className={styles.btnBack} onClick={handlePrevStep}>Kembali</button>
              <button 
                disabled={!canNextStep3} 
                className={`${styles.btnNext} ${canNextStep3 ? styles.btnNextActive : ''}`} 
                onClick={handleNextStep}
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Tahapan Wawancara (Review) */}
        {/* Step 4: Tahapan Wawancara (Review) */}
        {step === 4 && (
          <div className={styles.finalReviewContainer}>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Siap Memulai Wawancara?</h2>
              <div className={styles.stepHeaderDesc}>Pastikan Anda berada di lingkungan yang tenang dan siap untuk berinteraksi dengan AI interviewer</div>
            </div>

            <div className={styles.detailCard}>
               <h3 className={styles.detailCardTitle}>Detail Sesi Wawancara</h3>
               
               <div className={styles.detailSection}>
                 <div className={styles.detailLabel}>Pewawancara</div>
                 <div className={styles.detailRow}>
                   <div className={styles.avatarBlue}>
                     <span className="material-symbols-outlined">person</span>
                   </div>
                   <div>
                     <div className={styles.detailName}>Ibu Ratna Sari</div>
                     <div className={styles.detailSub}>Manajer HRD di SpeedHunt</div>
                   </div>
                 </div>
               </div>

               <div className={styles.detailSection}>
                 <div className={styles.detailLabel}>Posisi</div>
                 <div className={styles.detailRow}>
                   <div className={styles.avatarGreen}>
                     <span className="material-symbols-outlined">business_center</span>
                   </div>
                   <div>
                     <div className={styles.detailName}>{jobTab === 'baru' ? (jobTitle || 'Belum Diisi') : savedJobs.find(j => j.id === selectedSavedJob)?.job_title}</div>
                     <div className={styles.detailSub}>Industri: {jobTab === 'baru' ? industry : savedJobs.find(j => j.id === selectedSavedJob)?.industry}</div>
                   </div>
                 </div>
               </div>

               <div className={styles.detailSection} style={{ borderBottom: 'none', paddingBottom: 0 }}>
                 <div className={styles.detailLabel}>Tipe Wawancara</div>
                 <div className={styles.badgeJobSpecific}>{tahapWawancara === 'user' ? 'technical' : 'behavioral'}</div>
               </div>
            </div>

            <div className={styles.tipsCard}>
              <h3 className={styles.tipsCardTitle}>
                <span className="material-symbols-outlined">lightbulb</span> Tips Wawancara
              </h3>
              <ul className={styles.tipsListFinal}>
                <li>Tetap tenang dan bicara dengan jelas</li>
                <li>Berikan contoh konkret dari pengalaman Anda</li>
                <li>Jangan ragu untuk bertanya jika ada yang kurang jelas</li>
                <li>Tunjukkan antusiasme terhadap posisi yang dilamar</li>
              </ul>
            </div>

            <div className={styles.bottomActionFinal}>
              <button className={styles.btnStartInterview} onClick={handleStartInterview}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>play_arrow</span>
                Mulai Wawancara
              </button>
              <div className={styles.infoTextFinal}>1 sesi tersisa dari 1</div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
