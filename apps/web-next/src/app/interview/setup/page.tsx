'use client'

import { useCallback, useEffect, useMemo, useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { uploadResume, extractResumeText, deleteResume, deleteInterview, analyzeJob } from '@/hooks/use-api'
import { fetchApi } from '@/lib/fetch-api'
import { generateDynamicPersona, type Persona } from '@/lib/utils/persona'
import styles from './setup.module.css'

const STEPS = [
  { id: 1, title: 'Upload CV', icon: 'description', status: 'Opsional' },
  { id: 2, title: 'Info Lowongan', icon: 'domain', status: 'Kerja' },
  { id: 3, title: 'Persona', icon: 'person_search', status: 'Pewawancara' },
  { id: 4, title: 'Tahapan', icon: 'explore', status: 'Wawancara' },
]

const JOB_DRAFT_STORAGE_KEY = 'gaskarir.interviewSetup.jobDraft'

// Persona interface is now imported from @/lib/utils/persona

type InterviewSetupRecord = {
  id: string
  job_title: string
  company_name: string | null
  industry: string
  job_description: string | null
  status: string
  created_at: string
  question_count: number
}

type JobListingRecord = {
  id: string
  title: string
  company: string | null
  location: string | null
  job_type: string | null
  description: string | null
  requirements: string[] | null
  source: string | null
  match_breakdown: unknown
  created_at: string
}

type SavedJobRecord = {
  id: string
  job_title: string
  company_name: string | null
  industry: string
  job_description: string | null
  created_at: string
  location: string | null
  job_type: string | null
  requirements: string[] | null
  duplicateIds: string[]
}

type JobDraft = {
  jobTab: 'baru' | 'tersimpan'
  jobInputType: 'photo' | 'manual'
  jobManualText: string
  jobTitle: string
  industry: string
  selectedSavedJob: string | null
  uploadedJobFileName: string | null
  uploadedJobFilePath: string | null
}

function getJobListingIndustry(job: JobListingRecord) {
  if (job.match_breakdown && typeof job.match_breakdown === 'object' && !Array.isArray(job.match_breakdown)) {
    const industry = (job.match_breakdown as { industry?: unknown }).industry
    if (typeof industry === 'string' && industry.trim()) return industry
  }

  return 'technology'
}

function mapJobListingToSavedJob(job: JobListingRecord): SavedJobRecord {
  return {
    id: job.id,
    job_title: job.title,
    company_name: job.company,
    industry: getJobListingIndustry(job),
    job_description: job.description,
    created_at: job.created_at,
    location: job.location,
    job_type: job.job_type,
    requirements: job.requirements,
    duplicateIds: [job.id],
  }
}

export default function SetupWizardPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  
  // Step 1 State
  const [cvSkipped, setCvSkipped] = useState(false)
  const [uploadingCV, setUploadingCV] = useState(false)
  const [uploadedResumeId, setUploadedResumeId] = useState<string | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const jobFileInputRef = useRef<HTMLInputElement>(null)
  
  // Step 2 State
  const [jobTab, setJobTab] = useState<'baru' | 'tersimpan'>('baru')
  const [jobInputType, setJobInputType] = useState<'photo' | 'manual'>('manual')
  const [jobManualText, setJobManualText] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [industry, setIndustry] = useState('technology')
  const [selectedSavedJob, setSelectedSavedJob] = useState<string | null>(null)
  const [uploadedJobFileName, setUploadedJobFileName] = useState<string | null>(null)
  const [uploadedJobFilePath, setUploadedJobFilePath] = useState<string | null>(null)
  const [uploadingJob, setUploadingJob] = useState(false)
  
  // Step 3 State
  const [tahapWawancara, setTahapWawancara] = useState<'hr' | 'user'>('hr')
  const [gayaWawancara, setGayaWawancara] = useState<'santai' | 'profesional' | 'teknis'>('profesional')
  const [bahasaWawancara, setBahasaWawancara] = useState<'id' | 'en'>('id')
  const [personaGenerated, setPersonaGenerated] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [createdInterviewId, setCreatedInterviewId] = useState<string | null>(null)
  const [isAnalyzingJob, setIsAnalyzingJob] = useState(false)
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null)
  const [jobIdsToDelete, setJobIdsToDelete] = useState<string[] | null>(null)
  const [generatedPersona, setGeneratedPersona] = useState<Persona | null>(null)
  const [savedJobListings, setSavedJobListings] = useState<JobListingRecord[]>([])
  const [savedJobsLoading, setSavedJobsLoading] = useState(true)
  const [savedJobsError, setSavedJobsError] = useState<string | null>(null)
  const [jobDraftHydrated, setJobDraftHydrated] = useState(false)
  
  const loadSavedJobs = useCallback(async () => {
    setSavedJobsLoading(true)
    setSavedJobsError(null)

    try {
      const jobs = await fetchApi<JobListingRecord[]>('/api/jobs')
      setSavedJobListings(jobs)
    } catch (err: unknown) {
      const message = err instanceof Error && err.message
        ? err.message
        : 'Gagal memuat lowongan tersimpan.'
      setSavedJobsError(message)
    } finally {
      setSavedJobsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSavedJobs()
  }, [loadSavedJobs])

  const savedJobs = useMemo(() => {
    return savedJobListings
      .map(mapJobListingToSavedJob)
      .reduce<SavedJobRecord[]>((acc, current) => {
        const isDuplicate = acc.find(item =>
          item.job_title === current.job_title &&
          (item.company_name || '') === (current.company_name || '')
        )

        if (!isDuplicate) {
          acc.push(current)
        } else if (!isDuplicate.duplicateIds.includes(current.id)) {
          isDuplicate.duplicateIds.push(current.id)
        }

        return acc
      }, [])
  }, [savedJobListings])

  useEffect(() => {
    const rawDraft = window.localStorage.getItem(JOB_DRAFT_STORAGE_KEY)
    if (!rawDraft) {
      setJobDraftHydrated(true)
      return
    }

    try {
      const draft = JSON.parse(rawDraft) as Partial<JobDraft>
      if (draft.jobTab === 'baru' || draft.jobTab === 'tersimpan') setJobTab(draft.jobTab)
      if (draft.jobInputType === 'manual' || draft.jobInputType === 'photo') setJobInputType(draft.jobInputType)
      if (typeof draft.jobManualText === 'string') setJobManualText(draft.jobManualText)
      if (typeof draft.jobTitle === 'string') setJobTitle(draft.jobTitle)
      if (typeof draft.industry === 'string') setIndustry(draft.industry)
      if (typeof draft.selectedSavedJob === 'string' || draft.selectedSavedJob === null) setSelectedSavedJob(draft.selectedSavedJob)
      if (typeof draft.uploadedJobFileName === 'string' || draft.uploadedJobFileName === null) setUploadedJobFileName(draft.uploadedJobFileName)
      if (typeof draft.uploadedJobFilePath === 'string' || draft.uploadedJobFilePath === null) setUploadedJobFilePath(draft.uploadedJobFilePath)
    } catch {
      window.localStorage.removeItem(JOB_DRAFT_STORAGE_KEY)
    } finally {
      setJobDraftHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!jobDraftHydrated) return

    const draft: JobDraft = {
      jobTab,
      jobInputType,
      jobManualText,
      jobTitle,
      industry,
      selectedSavedJob,
      uploadedJobFileName,
      uploadedJobFilePath,
    }

    window.localStorage.setItem(JOB_DRAFT_STORAGE_KEY, JSON.stringify(draft))
  }, [
    industry,
    jobDraftHydrated,
    jobInputType,
    jobManualText,
    jobTab,
    jobTitle,
    selectedSavedJob,
    uploadedJobFileName,
    uploadedJobFilePath,
  ])

  useEffect(() => {
    if (!jobDraftHydrated || !selectedSavedJob || savedJobsLoading) return

    const canonicalJob = savedJobs.find(job => job.duplicateIds.includes(selectedSavedJob))
    if (!canonicalJob) {
      setSelectedSavedJob(null)
      return
    }

    if (canonicalJob.id !== selectedSavedJob) {
      setSelectedSavedJob(canonicalJob.id)
    }
  }, [jobDraftHydrated, savedJobs, savedJobsLoading, selectedSavedJob])

  const parseJobDescription = (desc: string) => {
    if (!desc) return { raw: '', lokasi: 'Unknown', tipe: 'full_time', requirements: [], responsibilities: [], skills: [] };
    
    const sections = {
      lokasi: 'Unknown',
      tipe: 'full_time',
      deskripsi: '',
      requirements: [] as string[],
      responsibilities: [] as string[],
      skills: [] as string[]
    }
    
    let currentSection = 'deskripsi';
    const lines = desc.split('\n');
    
    lines.forEach(line => {
      const t = line.trim();
      if (!t) return;

      if (t.toLowerCase().startsWith('lokasi:')) {
        const val = t.substring(7).trim();
        const parts = val.split(',');
        if (parts.length > 1) {
          // The last part is usually the job type (full_time, etc.)
          sections.tipe = parts[parts.length - 1].trim();
          // Everything before the last comma is the location
          sections.lokasi = parts.slice(0, parts.length - 1).join(',').trim();
        } else {
          sections.lokasi = val;
        }
        return;
      }

      if (t.toLowerCase().startsWith('requirements:')) {
        currentSection = 'requirements';
        return;
      }
      if (t.toLowerCase().startsWith('responsibilities:')) {
        currentSection = 'responsibilities';
        return;
      }
      if (t.toLowerCase().startsWith('skills:')) {
        currentSection = 'skills';
        return;
      }
      if (t.toLowerCase().startsWith('deskripsi:')) {
        currentSection = 'deskripsi';
        return;
      }
      
      if (currentSection === 'requirements' && (t.startsWith('-') || t.startsWith('•'))) {
        const req = t.substring(1).trim();
        sections.requirements.push(req);
        // Keep old heuristic as backup if no Skills section found
        if (req.toLowerCase().includes('react') || req.toLowerCase().includes('next.js')) {
          if (!sections.skills.includes('React')) sections.skills.push('React');
        }
      } else if (currentSection === 'skills' && (t.startsWith('-') || t.startsWith('•'))) {
        sections.skills.push(t.substring(1).trim());
      } else if (currentSection === 'responsibilities' && (t.startsWith('-') || t.startsWith('•'))) {
        sections.responsibilities.push(t.substring(1).trim());
      } else if (currentSection === 'deskripsi') {
        sections.deskripsi += t + ' ';
      }
    });

    return { 
      raw: desc, 
      lokasi: sections.lokasi,
      tipe: sections.tipe,
      deskripsi: sections.deskripsi.trim(), 
      requirements: sections.requirements, 
      responsibilities: sections.responsibilities,
      skills: sections.skills.length > 0 ? Array.from(new Set(sections.skills)) : ['Komunikasi', 'Teamwork']
    };
  }

// Local generateDynamicPersona removed - using shared utility

  const resetGeneratedInterview = () => {
    setCreatedInterviewId(null)
    setPersonaGenerated(false)
    setGeneratedPersona(null)
  }

  const handleSelectSavedJob = (jobId: string) => {
    if (selectedSavedJob === jobId) return
    setSelectedSavedJob(jobId)
    resetGeneratedInterview()
  }

  const handleDeleteJob = (e: React.MouseEvent, job: SavedJobRecord) => {
    e.stopPropagation();
    setJobIdsToDelete(job.duplicateIds);
  }

  const confirmDeleteJob = async () => {
    if (!jobIdsToDelete || jobIdsToDelete.length === 0) return;
    const idsToDelete = jobIdsToDelete
    const deletingSelectedJob = selectedSavedJob !== null && idsToDelete.includes(selectedSavedJob)

    try {
      await Promise.all(idsToDelete.map(id => fetchApi(`/api/jobs/${id}`, { method: 'DELETE' })))

      setSavedJobListings(prev => prev.filter(job => !idsToDelete.includes(job.id)))
      if (deletingSelectedJob) {
        setSelectedSavedJob(null)
        resetGeneratedInterview()
      }
      if (expandedJobId && idsToDelete.includes(expandedJobId)) setExpandedJobId(null)
    } catch (err: unknown) {
      const message = err instanceof Error && err.message
        ? err.message
        : 'Terjadi kesalahan saat menghapus lowongan. Silakan coba lagi.'
      setErrorModal({ title: 'Gagal Menghapus', message })
    } finally {
      setJobIdsToDelete(null)
    }
  }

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
    setUploadedResumeId(null)
    setUploadedFileName(null)
    setStep(2)
  }

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setErrorModal(null)

    // Client-side file validation
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg',
    ]
    if (!allowedTypes.includes(file.type)) {
      setErrorModal({ title: 'Format Tidak Valid', message: 'Format file tidak didukung. Gunakan PDF, DOC, DOCX, PNG, atau JPG' })
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      setErrorModal({ title: 'File Terlalu Besar', message: 'Ukuran file maksimal 5MB' })
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (file.size === 0) {
      setErrorModal({ title: 'File Kosong', message: 'File kosong, silakan pilih file lain' })
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setUploadingCV(true)

    let resumeIdToCleanup: string | null = null

    try {
      // Upload to Supabase Storage
      const resume = await uploadResume(file)
      resumeIdToCleanup = resume.id
      await extractResumeText(resume.id)
      resumeIdToCleanup = null
      setUploadedResumeId(resume.id)
      setUploadedFileName(file.name)
    } catch (err: unknown) {
      if (resumeIdToCleanup) {
        await deleteResume(resumeIdToCleanup).catch(() => undefined)
      }

      setErrorModal({
        title: 'CV Belum Terbaca',
        message: err instanceof Error ? err.message : 'Gagal mengunggah atau membaca CV. Periksa file Anda dan coba lagi.',
      })
      setUploadedResumeId(null)
      setUploadedFileName(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } finally {
      setUploadingCV(false)
    }
  }

  const handleGenerateAI = async () => {
    setIsGenerating(true)
    try {
      const selectedJob = savedJobs.find(j => j.id === selectedSavedJob)
      const payload = {
        jobTitle: jobTab === 'baru' ? jobTitle : (selectedJob?.job_title || 'Unknown Role'),
        industry: jobTab === 'baru' ? industry : (selectedJob?.industry || 'technology'),
        companyName: jobTab === 'baru' ? '' : (selectedJob?.company_name || ''),
        jobDescription: jobTab === 'baru' ? (jobInputType === 'manual' ? jobManualText : `File attached: ${uploadedJobFileName}`) : (selectedJob?.job_description || undefined),
        interviewType: tahapWawancara === 'user' ? 'technical' : 'behavioral',
        interviewStyle: gayaWawancara,
        questionCount: gayaWawancara === 'santai' ? 5 : gayaWawancara === 'profesional' ? 7 : 10,
        resumeId: uploadedResumeId || undefined,
        language: bahasaWawancara,
      }

      const interview = await fetchApi<InterviewSetupRecord>(createdInterviewId ? `/api/interviews/${createdInterviewId}` : '/api/interviews', {
        method: createdInterviewId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload)
      })

      if (interview) {
        setCreatedInterviewId(interview.id)
        
        // Generate dynamic persona display locally
        const selectedJob = savedJobs.find(j => j.id === selectedSavedJob)
        const finalTitle = jobTab === 'baru' ? jobTitle : (selectedJob?.job_title || 'Unknown Role')
        const companyName = jobTab === 'baru' ? payload.companyName : (selectedJob?.company_name || '')
        const persona = generateDynamicPersona(finalTitle, tahapWawancara, gayaWawancara, bahasaWawancara, interview.id, companyName)
        setGeneratedPersona(persona)

        // Generate questions
        await fetchApi(`/api/interviews/${interview.id}/questions`, { method: 'POST' })
        
        setPersonaGenerated(true)
      }
    } catch (err: unknown) {
      console.error('Setup Error:', err)
      const message = err instanceof Error && err.message
        ? err.message
        : 'Terjadi kesalahan sistem saat memproses wawancara. Silakan coba lagi.'
      setErrorModal({ title: 'Setup Gagal', message })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAnalisisLowongan = async () => {
    setIsAnalyzingJob(true)
    try {
      let finalTitle = jobTitle;
      const finalDescription = jobInputType === 'manual' ? jobManualText : `File attached: ${uploadedJobFileName}`;
      
      if (!finalTitle) {
        // Fallback title generation if user didn't provide one
        const firstLine = jobManualText.split('\n')[0]?.trim();
        if (jobInputType === 'manual' && firstLine && firstLine.length > 2 && !firstLine.includes('[JUDUL POSISI]')) {
          finalTitle = firstLine.substring(0, 100);
        } else {
          finalTitle = jobInputType === 'photo' ? 'Lowongan dari Foto' : 'Lowongan Baru';
        }
        setJobTitle(finalTitle);
      }

      const payload = {
        jobTitle: finalTitle,
        industry,
        companyName: '',
        jobDescription: finalDescription,
        resumeId: uploadedResumeId || undefined,
      }
      const wasExistingInterview = !!createdInterviewId

      const interview = await fetchApi<InterviewSetupRecord>(createdInterviewId ? `/api/interviews/${createdInterviewId}` : '/api/interviews', {
        method: createdInterviewId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload)
      })
      
      if (interview) {
        let analyzedInterview: InterviewSetupRecord
        try {
          analyzedInterview = await analyzeJob(interview.id, {
            jobDescription: finalDescription,
            jobInputType: jobInputType,
            filePath: uploadedJobFilePath || undefined
          }) as InterviewSetupRecord
        } catch (analyzeErr) {
          if (!wasExistingInterview) {
            await deleteInterview(interview.id).catch(() => undefined)
          }
          throw analyzeErr
        }

        const parsedJob = parseJobDescription(analyzedInterview.job_description || finalDescription)
        const savedJob = await fetchApi<JobListingRecord>('/api/jobs', {
          method: 'POST',
          body: JSON.stringify({
            externalId: `interview-setup:${analyzedInterview.id}`,
            title: analyzedInterview.job_title,
            company: analyzedInterview.company_name || undefined,
            location: parsedJob.lokasi !== 'Unknown' ? parsedJob.lokasi : undefined,
            jobType: parsedJob.tipe || undefined,
            description: analyzedInterview.job_description || finalDescription,
            requirements: parsedJob.requirements.slice(0, 50).map(req => req.slice(0, 500)),
            source: 'interview_setup',
            matchBreakdown: {
              industry: analyzedInterview.industry || industry,
              setupInterviewId: analyzedInterview.id,
            },
            createApplication: false,
          }),
        })

        setJobTitle(analyzedInterview.job_title)
        setIndustry(analyzedInterview.industry || industry)
        setSavedJobListings(prev => [savedJob, ...prev.filter(job => job.id !== savedJob.id)])
        await loadSavedJobs()
        setJobTab('tersimpan')
        setSelectedSavedJob(savedJob.id)
        setCreatedInterviewId(analyzedInterview.id)
      }
    } catch (err: unknown) {
      const message = err instanceof Error && err.message
        ? err.message
        : 'Gagal menganalisis lowongan. Silakan coba lagi.'
      setErrorModal({ title: 'Analisis Gagal', message })
    } finally {
      setIsAnalyzingJob(false)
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
  const canNextStep2 = jobTab === 'baru' 
    ? (jobInputType === 'manual' ? (jobManualText.includes('[JUDUL POSISI]') || jobManualText.length > 10) : uploadedJobFileName !== null)
    : selectedSavedJob !== null;
  const canNextStep3 = personaGenerated;

  const handleJobUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg',
    ];
    
    if (!allowedTypes.includes(file.type)) {
      setErrorModal({ title: 'Format Tidak Valid', message: 'Format file tidak didukung. Gunakan PDF, DOC, DOCX, PNG, atau JPG' });
      if (jobFileInputRef.current) jobFileInputRef.current.value = '';
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorModal({ title: 'File Terlalu Besar', message: 'Ukuran file maksimal 5MB' });
      if (jobFileInputRef.current) jobFileInputRef.current.value = '';
      return;
    }

    setUploadingJob(true);
    try {
      const data = await uploadResume(file); // Reusing upload logic
      setUploadedJobFileName(file.name);
      setUploadedJobFilePath(data.file_url);
    } catch (err) {
      console.error(err);
      setErrorModal({ title: 'Upload Gagal', message: 'Gagal mengupload file lowongan' });
    } finally {
      setUploadingJob(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Dynamic Error Modal */}
      {errorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`}>error</span>
            <h2 className={styles.modalTitle}>{errorModal.title}</h2>
            <p className={styles.modalDesc}>{errorModal.message}</p>
            <button className={styles.modalBtn} onClick={() => setErrorModal(null)}>
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {jobIdsToDelete && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <span className={`material-symbols-outlined ${styles.modalIcon}`} style={{ color: '#ef4444' }}>delete_forever</span>
            <h2 className={styles.modalTitle}>Hapus Lowongan?</h2>
            <p className={styles.modalDesc}>
              Apakah Anda yakin ingin menghapus lowongan ini? Tindakan ini tidak dapat dibatalkan.
              {jobIdsToDelete.length > 1 ? ` ${jobIdsToDelete.length} entri duplikat akan ikut dihapus.` : ''}
            </p>
            <div className={styles.modalBtnGroup}>
              <button className={styles.modalBtnOutline} onClick={() => setJobIdsToDelete(null)}>
                Batal
              </button>
              <button className={styles.modalBtnDanger} onClick={confirmDeleteJob}>
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {step <= 4 && (
        <nav className={styles.topBar}>
          <div className={styles.title}>Persiapan Wawancara</div>
          <Link href="/dashboard" className={styles.closeBtn}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>close</span>
          </Link>
        </nav>
      )}


      <div className={styles.container}>
        {/* Timeline Header */}
        {step <= 4 && (

          <div className={styles.timeline}>
            <div className={styles.timelineLine} />
            <div 
              className={styles.timelineActiveLine} 
              style={{ width: `calc((${step - 1} / 3) * (100% - 80px))` }}
            />

            {STEPS.map((s) => {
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
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              style={{ display: 'none' }}
              onChange={handleCvUpload}
            />

            {uploadedFileName ? (
              <div className={styles.uploadBox} style={{ borderColor: '#10b981', background: '#ecfdf5' }}>
                <span className={`material-symbols-outlined ${styles.uploadIcon}`} style={{ color: '#10b981' }}>check_circle</span>
                <div className={styles.uploadTitle} style={{ color: '#047857' }}>CV Berhasil Diupload</div>
                <div className={styles.uploadDesc} style={{ color: '#374151' }}>
                  {uploadedFileName}
                </div>
                <button
                  className={styles.uploadBtn}
                  onClick={() => {
                    setUploadedResumeId(null)
                    setUploadedFileName(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  style={{ background: '#fee2e2', color: '#991b1b' }}
                >
                  Hapus & Upload Ulang
                </button>
              </div>
            ) : (
              <div className={styles.uploadBox}>
                <span className={`material-symbols-outlined ${styles.uploadIcon}`}>upload</span>
                <div className={styles.uploadTitle}>Upload CV</div>
                <div className={styles.uploadDesc}>
                  PDF, DOCX, atau foto/screenshot CV (PNG, JPG) • Maksimal 5MB
                </div>
                <button
                  className={styles.uploadBtn}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingCV}
                >
                  {uploadingCV ? 'Membaca CV...' : 'Pilih File'}
                </button>
              </div>
            )}

            <div className={styles.bottomNav} style={{ flexDirection: 'column' }}>
              <button className={styles.btnSkip} onClick={handleSkipCV}>Lewati langkah ini</button>
              <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
                <button className={styles.btnBack} onClick={() => router.push('/dashboard')}>Kembali</button>
                <button
                  className={`${styles.btnNext} ${uploadedResumeId ? styles.btnNextActive : ''}`}
                  disabled={!uploadedResumeId || uploadingCV}
                  onClick={handleNextStep}
                >
                  Berikutnya
                </button>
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
                    <div style={{ marginTop: '1rem' }}>
                      <input
                        ref={jobFileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        style={{ display: 'none' }}
                        onChange={handleJobUpload}
                      />
                      
                      {uploadedJobFileName ? (
                        <div className={styles.uploadBox} style={{ margin: 0, borderColor: '#10b981', background: '#ecfdf5' }}>
                          <span className={`material-symbols-outlined ${styles.uploadIcon}`} style={{ color: '#10b981' }}>check_circle</span>
                          <div className={styles.uploadTitle} style={{ color: '#047857' }}>File Lowongan Berhasil Dipilih</div>
                          <div className={styles.uploadDesc} style={{ color: '#374151' }}>
                            {uploadedJobFileName}
                          </div>
                          <button
                            className={styles.uploadBtn}
                            onClick={() => {
                              setUploadedJobFileName(null);
                              setUploadedJobFilePath(null);
                              if (jobFileInputRef.current) jobFileInputRef.current.value = '';
                            }}
                            style={{ background: '#fee2e2', color: '#991b1b' }}
                          >
                            Hapus & Ganti File
                          </button>
                        </div>
                      ) : (
                        <div className={styles.uploadBox} style={{ margin: 0, padding: '2rem 1rem', background: '#f9fafb' }}>
                          <span className={`material-symbols-outlined ${styles.uploadIcon}`}>upload</span>
                          <div className={styles.uploadTitle}>Upload Lowongan</div>
                          <div className={styles.uploadDesc}>DOC, PDF, PNG, JPG Max 5MB</div>
                          <button 
                            className={styles.btnSecondary} 
                            onClick={() => jobFileInputRef.current?.click()}
                            disabled={uploadingJob}
                          >
                            {uploadingJob ? 'Memproses...' : 'Pilih File Disini'}
                          </button>
                        </div>
                      )}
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
                      <button className={styles.btnSecondary} style={{ marginBottom: '1rem' }} onClick={() => setJobManualText('[JUDUL POSISI] - [NAMA PERUSAHAAN]\nLokasi: [KOTA], [TIPE PEKERJAAN]\n\nDeskripsi:\n[DESKRIPSI SINGKAT PERUSAHAAN DAN POSISI]\n\nRequirements:\n- [REQUIREMENT 1]\n- [REQUIREMENT 2]\n- [REQUIREMENT 3]\n\nResponsibilities:\n- [TANGGUNG JAWAB 1]\n- [TANGGUNG JAWAB 2]')}>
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
                
                <button 
                  className={`${styles.btnNext} ${((jobInputType === 'manual' && (jobManualText.includes('[JUDUL POSISI]') || jobManualText.length > 5)) || (jobInputType === 'photo' && uploadedJobFileName)) ? styles.btnNextActive : ''}`} 
                  style={{ width: '100%', marginBottom: '1rem' }}
                  onClick={handleAnalisisLowongan}
                  disabled={isAnalyzingJob || !((jobInputType === 'manual' && (jobManualText.includes('[JUDUL POSISI]') || jobManualText.length > 5)) || (jobInputType === 'photo' && uploadedJobFileName))}
                >
                  {isAnalyzingJob ? 'Sedang Menganalisis...' : 'Analisis Lowongan'}
                </button>
              </div>
            )}

            {jobTab === 'tersimpan' && (
              <div>
                {savedJobsLoading ? (
                  <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#6b7280' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '3rem', opacity: 0.5, marginBottom: '1rem' }}>work_history</span>
                    <div>Memuat lowongan tersimpan...</div>
                  </div>
                ) : savedJobsError ? (
                  <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#ef4444' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '3rem', opacity: 0.5, marginBottom: '1rem' }}>error</span>
                    <div>{savedJobsError}</div>
                  </div>
                ) : savedJobs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#6b7280' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '3rem', opacity: 0.5, marginBottom: '1rem' }}>work</span>
                    <div>Belum ada lowongan tersimpan</div>
                    <div style={{ fontSize: '0.875rem' }}>Analisis lowongan baru untuk menyimpannya</div>
                  </div>
                ) : (
                  savedJobs.map(job => {
                    const isExpanded = expandedJobId === job.id;
                    const parsed = parseJobDescription(job.job_description || '');
                    if (job.location) parsed.lokasi = job.location
                    if (job.job_type) parsed.tipe = job.job_type
                    if (job.requirements?.length) parsed.requirements = job.requirements
                    
                    return (
                      <div 
                        key={job.id} 
                        className={`${styles.jobSavedCard} ${selectedSavedJob === job.id ? styles.jobSavedCardActive : ''}`}
                        onClick={() => {
                          handleSelectSavedJob(job.id);
                        }}
                      >
                        <div className={styles.jobTitleRow}>
                          <div className={styles.jobTitle}>{job.job_title}</div>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button
                              className={styles.deleteIconBtn}
                              onClick={(e) => handleDeleteJob(e, job)}
                              aria-label={`Hapus lowongan ${job.job_title}`}
                              title="Hapus lowongan"
                            >
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                            <div className={`${styles.radioCircle} ${selectedSavedJob === job.id ? styles.radioCircleActive : ''}`}>
                              {selectedSavedJob === job.id && <div className={styles.radioInner} />}
                            </div>
                          </div>
                        </div>
                        <div className={styles.jobCompany}>{job.company_name || 'Unknown'}</div>
                        
                        <div className={styles.jobMetaGrid}>
                          <div>
                            <div className={styles.jobMetaLabel} style={{ fontSize: '0.75rem', color: '#6b7280' }}>Lokasi:</div>
                            <div style={{ fontWeight: 700, color: '#000'}}>{parsed.lokasi}</div>
                          </div>
                          <div>
                            <div className={styles.jobMetaLabel} style={{ fontSize: '0.75rem', color: '#6b7280' }}>Tipe:</div>
                            <div style={{ fontWeight: 700, color: '#000'}}>{parsed.tipe}</div>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#6b7280', marginBottom: '1rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>schedule</span> Kemarin</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>verified</span> {parsed.skills.length} skill teknis</span>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                           <button 
                             className={selectedSavedJob === job.id ? styles.btnBlackWide : styles.btnSecondary} 
                             onClick={(e) => { e.stopPropagation(); handleSelectSavedJob(job.id); }} 
                             style={{ margin: 0, padding: '0.5rem 2rem', flex: 1, justifyContent: 'center' }}
                           >
                             {selectedSavedJob === job.id ? 'Dipilih' : 'Pilih Lowongan Ini'}
                           </button>
                           <span 
                             style={{ fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                             onClick={(e) => { e.stopPropagation(); setExpandedJobId(isExpanded ? null : job.id); }}
                           >
                             {isExpanded ? 'Sembunyikan Detail ▼' : 'Lihat Detail ▶'}
                           </span>
                        </div>
                
                        {isExpanded && (
                          <div className={styles.jobDetailsExpanded} onClick={(e) => e.stopPropagation()}>
                            <div className={styles.jobDetailsSection}>
                              <h4 className={styles.jobDetailsSectionTitle}>Ringkasan Lowongan</h4>
                              <div style={{ fontSize: '0.875rem', color: '#111827', lineHeight: 1.6 }}>
                                {parsed.deskripsi || 'Belum ada ringkasan lowongan yang tersedia.'}
                              </div>
                            </div>

                            <div className={styles.jobDetailsSection}>
                              <h4 className={styles.jobDetailsSectionTitle}>Requirements</h4>
                              <div style={{ marginBottom: '0.75rem' }}>
                                <div style={{ fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem' }}>Keahlian Teknis:</div>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                   {parsed.skills.map((s, idx) => <span key={idx} className={styles.skillPill}>{s}</span>)}
                                </div>
                              </div>
                              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.875rem', color: '#111827', display: 'flex', flexDirection: 'column', gap: '0.5rem', margin: 0 }}>
                                {parsed.requirements.length > 0
                                  ? parsed.requirements.map((r, i) => <li key={i}>{r}</li>)
                                  : <li>Tidak ada kualifikasi spesifik yang terdeteksi.</li>
                                }
                              </ul>
                            </div>
                            
                            <div className={styles.jobDetailsSection}>
                              <h4 className={styles.jobDetailsSectionTitle}>Tanggung Jawab</h4>
                              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.875rem', color: '#111827', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                 {parsed.responsibilities.length > 0 
                                   ? parsed.responsibilities.map((r, i) => <li key={i}><span style={{ color: '#2563eb', fontWeight: 'bold' }}>•</span> {r}</li>)
                                   : <li>{parsed.deskripsi || 'Tidak ada detail spesifik'}</li>
                                 }
                              </ul>
                            </div>
                            
                            <div className={styles.jobDetailsSection} style={{ marginBottom: 0 }}>
                              <h4 className={styles.jobDetailsSectionTitle}>Informasi Perusahaan</h4>
                              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                                 <span style={{ color: '#6b7280' }}>Industri:</span>
                                 <span>{job.industry}</span>
                              </div>
                              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                                 <span style={{ color: '#6b7280' }}>Ukuran:</span>
                                 <span>Unknown</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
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
              {uploadedResumeId ? (
                <div className={styles.jobSavedCard} style={{ margin: 0, padding: '1rem', border: '3px solid #000', boxShadow: '4px 4px 0 0 #10b981', background: '#f0fdf4' }}>
                  <div style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>check_circle</span> CV Terdeteksi
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#000' }}>
                    {uploadedFileName || 'Resume Terpilih'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    Persona dan pertanyaan akan disesuaikan dengan isi CV Anda.
                  </div>
                </div>
              ) : (
                <div className={styles.warningBox}>
                   <span className="material-symbols-outlined" style={{ color: '#d97706'}}>warning</span>
                   CV tidak tersedia
                </div>
              )}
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
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: generatedPersona?.avatarColor || '#a7f3d0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <span className="material-symbols-outlined" style={{ color: '#fff' }}>{generatedPersona?.avatarIcon || 'person'}</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: '#000' }}>{generatedPersona?.name || 'Ibu Ratna Sari'}</div>
                      <div style={{ fontSize: '0.875rem', color: '#374151' }}>{generatedPersona?.role || 'Manajer HRD'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{generatedPersona?.age || 42} tahun • {generatedPersona?.bio}</div>
                    </div>
                 </div>
                 <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem'}}>Contoh Pertanyaan:</p>
                 <div style={{ fontStyle: 'italic', color: '#374151', marginBottom: '1.5rem' }}>
                   {uploadedResumeId 
                      ? `"${generatedPersona?.exampleQuestion || 'Mari ceritakan pengalaman Anda.'}"`
                      : `"Karena CV tidak tersedia, ${ (generatedPersona?.exampleQuestion || 'mari ceritakan pengalaman Anda').toLowerCase()}"`}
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
          <div>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepHeaderTitle}>Review Persiapan</h2>
              <div className={styles.stepHeaderDesc}>Pastikan semua informasi sudah benar sebelum memulai</div>
            </div>

            <div className={styles.topSummaryGrid}>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">description</span> CV
                </div>
                <div className={styles.summaryValue} style={{ color: uploadedResumeId ? '#16a34a' : '#ef4444' }}>
                  {uploadedResumeId ? 'Terdeteksi' : 'Tidak tersedia'}
                </div>
                <div className={styles.summarySub}>
                  {uploadedResumeId ? (uploadedFileName || 'Resume.pdf') : 'Pertanyaan umum'}
                </div>
              </div>

              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">domain</span> Lowongan
                </div>
                <div className={styles.summaryValue} style={{ color: '#2563eb' }}>Dianalisis</div>
                <div className={styles.summarySub}>
                  {jobTab === 'baru' ? (jobTitle || 'Lowongan Baru') : savedJobs.find(j => j.id === selectedSavedJob)?.job_title}
                </div>
              </div>

              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>
                  <span className="material-symbols-outlined">person</span> Pewawancara
                </div>
                <div className={styles.summaryValue} style={{ color: '#16a34a' }}>Sesuai Persona</div>
                <div className={styles.summarySub}>
                  {generatedPersona?.name || 'Bapak Budi Santoso'}
                </div>
              </div>
            </div>

            <div className={styles.personaReviewCard}>
              <div className={styles.personaHeader}>
                <div className={styles.personaAvatar}>
                  <span className="material-symbols-outlined" style={{ fontSize: '2.5rem', color: generatedPersona?.avatarColor || '#3b82f6' }}>
                    {generatedPersona?.avatarIcon || 'person'}
                  </span>
                </div>
                <div className={styles.personaInfo}>
                  <div className={styles.personaName}>{generatedPersona?.name || 'Bapak Budi Santoso'}</div>
                  <div className={styles.personaRole}>{generatedPersona?.role || 'Manajer HRD'}</div>
                  {generatedPersona?.company && <div className={styles.personaCompany}>di {generatedPersona.company}</div>}
                </div>
              </div>
              
              <div className={styles.personaBadge}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>coffee</span> 
                {gayaWawancara === 'santai' ? 'Latihan Santai' : gayaWawancara === 'profesional' ? 'Simulasi Profesional' : 'Tantangan Teknis'}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#4b5563' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>schedule</span>
                Estimasi durasi: 30 menit
              </div>
            </div>

            <div className={styles.statusInfoBox}>
              <span className={`material-symbols-outlined ${styles.statusIcon}`}>check_circle</span>
              <div>
                <div style={{ fontWeight: 800 }}>Setup Lengkap</div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', opacity: 0.8 }}>Wawancara dipersonalisasi sesuai profil Anda</div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <div className={styles.tipsSectionTitle}>Tips Singkat:</div>
              <ul className={styles.tipsList}>
                <li>Siapkan lingkungan yang tenang</li>
                <li>Jawab dengan contoh spesifik</li>
                <li>Gunakan metode STAR untuk pertanyaan behavioral</li>
              </ul>
            </div>

            <div className={styles.statusInfoBox} style={{ background: '#f0fdf4', marginBottom: '3rem' }}>
              <span className={`material-symbols-outlined ${styles.statusIcon}`}>check_circle</span>
              <div>
                <div style={{ fontWeight: 800 }}>Siap Memulai</div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', opacity: 0.8 }}>Semua persiapan selesai. Klik tombol navigasi di bawah untuk melanjutkan.</div>
              </div>
            </div>

            <div className={styles.bottomNav}>
              <button className={styles.btnBack} onClick={handlePrevStep}>Kembali</button>
              <button 
                className={`${styles.btnNext} ${styles.btnNextActive}`} 
                onClick={handleStartInterview}
              >
                Mulai Wawancara
              </button>
            </div>
          </div>
        )}


      </div>
    </div>
  )
}
