'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuestions, useInterview, startInterview, submitAnswer, generateResult } from '@/hooks/use-api'
import { useSpeechRecognition } from '@/hooks/use-speech'
import { generateDynamicPersona, type Persona } from '@/lib/utils/persona'
import styles from './session.module.css'

const FALLBACK_QUESTIONS = [
  { id: 'q1', question_order: 1, question_text: 'Ceritakan pengalaman Anda saat harus menyelesaikan masalah di bawah tekanan. Langkah apa yang Anda ambil dan apa hasilnya?', question_type: 'behavioral' },
  { id: 'q2', question_order: 2, question_text: 'Berikan contoh saat Anda harus bekerja dengan tim yang memiliki pandangan berbeda.', question_type: 'behavioral' },
  { id: 'q3', question_order: 3, question_text: 'Ceritakan tentang proyek paling menantang yang pernah Anda kerjakan.', question_type: 'behavioral' },
  { id: 'q4', question_order: 4, question_text: 'Pernahkah Anda mengambil inisiatif yang tidak diminta atasan?', question_type: 'behavioral' },
  { id: 'q5', question_order: 5, question_text: 'Bagaimana Anda menangani feedback negatif dari atasan?', question_type: 'behavioral' },
]
 
// Persona interface is now imported from @/lib/utils/persona

export default function InterviewSessionPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const { data: apiQuestions, loading: questionsLoading } = useQuestions(id !== 'demo' ? id : null)
  const { data: interviewData, loading: interviewLoading } = useInterview(id !== 'demo' ? id : null)

  const questions = id === 'demo' ? FALLBACK_QUESTIONS : (apiQuestions || [])

  const [showIntro, setShowIntro] = useState(id !== 'demo')

  const [currentQ, setCurrentQ] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [answerStartTime, setAnswerStartTime] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [isAiSpeaking, setIsAiSpeaking] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [showMicModal, setShowMicModal] = useState(true)
  
  // Real-time speech recognition
  const { transcript, isRecording, startRecording, stopRecording, resetTranscript, hasSupport } = useSpeechRecognition()

  // Track metrics per question
  const [fillerCount, setFillerCount] = useState(0)
  const [wpm, setWpm] = useState(0)
  const [started, setStarted] = useState(false)
  
  // Mic Test State
  const [micLevel, setMicLevel] = useState(0)
  const [micTested, setMicTested] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Start interview only after intro is dismissed
  useEffect(() => {
    if (!started && id !== 'demo' && !showIntro) {
      startInterview(id).catch(() => {})
      setStarted(true)
    }
  }, [id, started, showIntro])


  // Timer
  useEffect(() => {
    if (showIntro) return
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [showIntro])

  // Fake Progress for Processing Modal
  useEffect(() => {
    if (submitting) {
      setProcessingProgress(10)
      const interval = setInterval(() => {
        setProcessingProgress(p => {
          const next = p + Math.floor(Math.random() * 15)
          return next > 95 ? 95 : next
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [submitting])

  // Generate consistent persona based on interview ID
  const generatedPersona = useMemo<Persona | null>(() => {
    if (!interviewData) return null
    
    return generateDynamicPersona(
      interviewData.job_title,
      interviewData.interview_type === 'technical' ? 'user' : 'hr',
      interviewData.question_count <= 3 ? 'santai' : interviewData.question_count <= 6 ? 'profesional' : 'teknis',
      (interviewData as any).language || 'id',
      id
    )
  }, [id, interviewData])

  const audioRef = useRef<HTMLAudioElement | null>(null)

  const speakTextFallback = useCallback((text: string, gender: 'male' | 'female') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    // Cancel any current speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Determine language from interview data
    const langCode = interviewData?.language === 'en' ? 'en-US' : 'id-ID'
    utterance.lang = langCode

    // Try to find a suitable voice
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(v => 
      v.lang.includes(langCode) && 
      (gender === 'female' ? /female|samantha|zira/i.test(v.name) : /male|david|mark/i.test(v.name))
    ) || voices.find(v => v.lang.includes(langCode))

    if (preferredVoice) utterance.voice = preferredVoice
    utterance.rate = 1.0
    utterance.pitch = 1.0

    utterance.onstart = () => setIsAiSpeaking(true)
    utterance.onend = () => setIsAiSpeaking(false)
    utterance.onerror = () => setIsAiSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }, [interviewData?.language])

  const speakText = useCallback(async (text: string, gender: 'male' | 'female') => {
    // Stop any existing playback
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    // Brief delay to ensure state transitions are smooth
    await new Promise(resolve => setTimeout(resolve, 600))

    try {
      const voice = gender === 'female' ? 'shimmer' : 'onyx'
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.warn('[TTS] API failed, using browser fallback:', errorData.error || 'Failed to fetch TTS')
        speakTextFallback(text, gender)
        return
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioRef.current = audio

      audio.onplay = () => setIsAiSpeaking(true)
      audio.onended = () => {
        setIsAiSpeaking(false)
        URL.revokeObjectURL(url)
      }
      audio.onerror = () => {
        setIsAiSpeaking(false)
        URL.revokeObjectURL(url)
      }

      await audio.play()
    } catch (err) {
      console.error('[TTS] Main API failed, using browser fallback:', err)
      speakTextFallback(text, gender)
    }
  }, [speakTextFallback])

  // Text-To-Speech Logic Trigger
  useEffect(() => {
    if (showIntro) return
    if (questions.length > 0 && currentQ < questions.length) {
      const text = questions[currentQ].question_text
      const gender = generatedPersona?.gender || 'male'
      speakText(text, gender)
    }
  }, [currentQ, questions, showIntro, generatedPersona, speakText])
  
  // Cleanup Audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')

  // Count filler words live
  useEffect(() => {
    if (transcript) {
      const matches = transcript.match(/\b(um|uh|ah|eh|emm|hmm|erm|uhh|umm|anu)\b/gi)
      setFillerCount(matches ? matches.length : 0)
      
      const duration = answerStartTime ? Math.max(1, Math.round((Date.now() - answerStartTime) / 1000)) : 1
      const wordCount = transcript.trim().split(/\s+/).length
      setWpm(Math.round((wordCount / duration) * 60))
    }
  }, [transcript, answerStartTime])

  const toggleRecording = () => {
    if (!hasSupport) {
      alert('Browser Anda tidak mendukung Web Speech API. Silakan gunakan Google Chrome.')
      return
    }

    if (!isRecording) {
      startRecording()
      setAnswerStartTime(Date.now())
      resetTranscript()
      setFillerCount(0)
      setWpm(0)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
        setIsAiSpeaking(false)
      }
    } else {
      stopRecording()
    }
  }

  const startMicTest = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      micStreamRef.current = stream
      
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext
      
      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyserRef.current = analyser
      source.connect(analyser)
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount)
      
      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray)
        let sum = 0
        for (let i = 0; i < dataArray.length; i++) {
           sum += dataArray[i]
        }
        const average = sum / dataArray.length
        const level = Math.min(100, Math.round((average / 128) * 100))
        setMicLevel(level)
        
        if (level > 10) setMicTested(true)
        
        animationFrameRef.current = requestAnimationFrame(updateLevel)
      }
      
      updateLevel()
      setMicError(null)
    } catch (err: any) {
      // Only log unexpected errors to console to avoid triggering dev overlays for handled permission denials
      if (err.name !== 'NotAllowedError' && err.name !== 'PermissionDeniedError') {
        console.error('Unexpected error accessing microphone:', err)
      }
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError('Izin mikrofon ditolak. Silakan aktifkan izin di pengaturan browser kamu.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setMicError('Mikrofon tidak ditemukan. Pastikan perangkat kamu terpasang dengan benar.')
      } else {
        setMicError('Gagal mengakses mikrofon. Pastikan tidak ada aplikasi lain yang sedang menggunakannya.')
      }
    }
  }

  const stopMicTest = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {})
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop())
      micStreamRef.current = null
    }
    setMicLevel(0)
  }

  useEffect(() => {
    return () => stopMicTest()
  }, [])

  const handleNext = async () => {
    if (questions.length === 0) return
    
    if (transcript && id !== 'demo') {
      setSubmitting(true)
      try {
        const duration = answerStartTime
          ? Math.round((Date.now() - answerStartTime) / 1000)
          : 0
        await submitAnswer(id, questions[currentQ].id, transcript, duration)
      } catch (err) {
        console.error('Failed to submit answer:', err)
      }
      setSubmitting(false)
    }

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1)
      resetTranscript()
      stopRecording()
      setAnswerStartTime(null)
    }
  }

  const handleEnd = () => {
    setShowExitModal(true)
  }

  const confirmEnd = async () => {
    setShowExitModal(false)
    setSubmitting(true)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
      setIsAiSpeaking(false)
    }
    try {
      if (transcript && id !== 'demo' && questions.length > 0) {
        const duration = answerStartTime
          ? Math.round((Date.now() - answerStartTime) / 1000)
          : 0
        await submitAnswer(id, questions[currentQ].id, transcript, duration)
      }
      if (id !== 'demo') {
        await generateResult(id, seconds)
      } else {
        // give it artificial delay in demo mode so the processing modal is visible
        await new Promise(resolve => setTimeout(resolve, 3500))
      }
    } catch (err) {
      console.error('Failed to complete interview:', err)
    }
    setSubmitting(false)
    router.push(`/interview/${id}/result`)
  }


  const currentQuestionText = questions[currentQ]?.question_text || 'Memuat pertanyaan...'

  return (
    <div className={styles.page}>
      


      <div className={styles.userVideoTopRight}>
        <span className="material-symbols-outlined">person</span>
      </div>

      {/* ─── Center AI Stage ─── */}
      <div className={styles.centerStage}>
        <div 
          className={`${styles.aiAvatarCircle} ${isAiSpeaking ? styles.aiAvatarSpeaking : ''}`}
          style={{ borderColor: generatedPersona?.avatarColor || 'var(--color-primary)' }}
        >
          {generatedPersona ? (
            <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: generatedPersona.avatarColor }}>
              {generatedPersona.avatarIcon}
            </span>
          ) : (
            <div className={styles.catAvatarDummy}>😺</div>
          )}
        </div>
        
        {generatedPersona && (
          <div className={styles.aiPersonaLabel}>
             <div className={styles.aiPersonaName}>{generatedPersona.name}</div>
             <div className={styles.aiPersonaRole}>{generatedPersona.role}</div>
          </div>
        )}

        <div className={styles.chatBubble}>
          {questionsLoading ? 'Memuat pertanyaan...' : currentQuestionText}
        </div>

        <div className={styles.listeningIndicator}>
          <div className={`${styles.liveDotSmall} ${isRecording ? styles.recordingDot : ''}`} />
          {transcript || (isRecording ? 'Mendengarkan...' : 'Tekan tombol mikrofon di bawah')}
        </div>
      </div>

      {/* ─── Bottom Controls ─── */}
      <div className={styles.bottomControlPill}>
        <button className={styles.controlPillBtn} title="Info">
          <span className="material-symbols-outlined">info</span>
        </button>
        <button className={`${styles.controlPillBtn} ${styles.btnBlue}`} title="Chat">
          <span className="material-symbols-outlined">chat</span>
        </button>
        
        <button 
          className={`${styles.controlPillBtn} ${isRecording ? styles.btnRed : ''}`} 
          onClick={toggleRecording}
          title={isRecording ? 'Stop Recording' : 'Start Recording'}
        >
          <span className="material-symbols-outlined">
            {isRecording ? 'mic_off' : 'mic'}
          </span>
        </button>

        <button 
          className={styles.controlPillBtn} 
          onClick={handleNext}
          disabled={submitting || currentQ >= questions.length - 1 || questions.length === 0}
          title="Pertanyaan Selanjutnya"
        >
          <span className="material-symbols-outlined">videocam_off</span>
        </button>

        <button 
          className={`${styles.controlPillBtn} ${styles.btnRed}`} 
          onClick={handleEnd}
          disabled={submitting}
          title="Akhiri Wawancara"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* ─── Modals ─── */}
      {showMicModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCardCenter}>
            <h3 className={styles.modalTitleCenter}>Info penting nih!</h3>
            <p className={styles.modalDescCenter}>Pastikan kamu udah beri izin akses mikrofon untuk browsermu, ya!</p>
            
            <div className={styles.micTestSection}>
              <p className={styles.micTestSubtitle}>Tes Mikrofon</p>
              
              <div className={styles.visualizerContainer}>
                 {[...Array(12)].map((_, i) => (
                   <div 
                     key={i} 
                     className={styles.visualizerBar} 
                     style={{ 
                       height: `${Math.max(10, micLevel * (0.5 + Math.random() * 0.5) * (1 - Math.abs(i - 5.5) / 6))}%`,
                       backgroundColor: micLevel > 10 ? '#10b981' : '#e5e7eb'
                     }} 
                   />
                 ))}
              </div>

              {!micStreamRef.current ? (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                  {micError && (
                    <div className={styles.micErrorBox}>
                       <span className="material-symbols-outlined">warning</span>
                       <p>{micError}</p>
                    </div>
                  )}
                  <button className={styles.btnBlack} onClick={startMicTest}>
                    <span className="material-symbols-outlined" style={{ marginRight: '0.5rem' }}>mic</span>
                    {micError ? 'Coba Lagi' : 'Izinkan & Tes Mic'}
                  </button>
                </div>
              ) : (
                <div className={styles.micStatusTag}>
                   <span className="material-symbols-outlined" style={{ color: micTested ? '#10b981' : '#f59e0b' }}>
                     {micTested ? 'check_circle' : 'pending'}
                   </span>
                   {micTested ? 'Mikrofon terdeteksi!' : 'Silakan bicara untuk mengetes...'}
                </div>
              )}
            </div>
            
            <div className={styles.grayWarningBox}>
               <p className={styles.warningBoxTitle}>Pastiin!!!</p>
               <div className={styles.warningRow}>
                  <div className={styles.warningIconApple}></div>
                  <span>Jika kamu pengguna iOS pastiin tidak menggunakan silent mode</span>
               </div>
               <div className={styles.warningRow}>
                  <div className={styles.warningIconAndroid}>🤖</div>
                  <span>Jika kamu pengguna Android pastiin tidak ada tab lain yang terbuka</span>
               </div>
            </div>
            
            <div className={styles.modalActionsFlex}>
               <button 
                 className={micTested ? styles.btnBlack : styles.btnGrayDisabled} 
                 onClick={() => {
                   stopMicTest()
                   setShowMicModal(false)
                 }}
                 disabled={!micTested}
               >
                 Ok, Mulai
               </button>
               <button className={styles.btnOutlineThin} onClick={() => {
                 stopMicTest()
                 setShowMicModal(false)
               }}>Lewati</button>
            </div>
          </div>
        </div>
      )}

      {showExitModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <h3 className={styles.modalTitle}>Kamu yakin mau nutup wawancara ini?</h3>
            <p className={styles.modalDesc}>Mengakhiri percakapan akan memutuskan sesi dan menutup interaksi saat ini.</p>
            <div className={styles.modalActions}>
              <button className={styles.btnDanger} onClick={confirmEnd}>Akhiri</button>
              <button className={styles.btnOutline} onClick={() => setShowExitModal(false)}>Lanjutkan</button>
            </div>
          </div>
        </div>
      )}

      {submitting && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCardCenter}>
            <h3 className={styles.modalTitleCenter}>Sedang memproses skor kamu...</h3>
            <p className={styles.modalDescCenter}>Proses ini bakal makan waktu sekitar 30 sampai 60 detik, jadi sabar ya!</p>
            <div className={styles.progressBarWrapper}>
              <div className={styles.progressBarFill} style={{ width: `${processingProgress}%` }}></div>
            </div>
            <p className={styles.progressTextSmall}>{processingProgress}%</p>
            <div className={styles.processingPill}>Memproses...</div>
          </div>
        </div>
      )}

      {/* ─── Intro Overlay (Unique Neo Brutalist) ─── */}
      {showIntro && (
        <div className={styles.introOverlayUnique}>
          <div className={styles.introNavBarUnique}>
            <button className={styles.navBackButtonUnique} onClick={() => router.back()}>
              <span className="material-symbols-outlined">arrow_back</span> Back
            </button>
          </div>

          <div className={styles.introContainerUnique}>
            <h1 className={styles.neoTitleUnique}>SIAP MEMULAI?</h1>
            <p className={styles.neoDescUnique}>Pastikan Anda berada di lingkungan yang tenang dan siap untuk berinteraksi dengan AI interviewer.</p>

            <div className={styles.neoGridUnique}>
               {/* Posisi Card */}
               <div className={styles.neoCardBlue}>
                  <div className={styles.neoCardLabel}>Posisi Dilamar</div>
                  <div className={styles.neoCardValue}>{interviewLoading ? 'MEMUAT...' : (interviewData?.job_title || '-')}</div>
                  <div className={styles.neoCardSub}>di {interviewLoading ? '...' : (generatedPersona?.company || '-')}</div>
                  <div className={styles.neoBadgeTag}>{interviewData?.interview_type === 'technical' ? 'Technical' : 'Job Specific'}</div>
               </div>

               {/* Pewawancara Card */}
               <div className={styles.neoCardPink}>
                  <div className={styles.neoCardLabel}>Pewawancara AI</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                      <div className={styles.neoAvatarHuge}>
                         <span className="material-symbols-outlined" style={{ color: '#000' }}>{interviewLoading ? 'sync' : (generatedPersona?.avatarIcon || 'person')}</span>
                      </div>
                      <div>
                         <div className={styles.neoCardValue} style={{ fontSize: '1.1rem' }}>{interviewLoading ? 'MEMUAT...' : (generatedPersona?.name || '-')}</div>
                         <div className={styles.neoCardSub}>{interviewLoading ? '...' : (generatedPersona?.role || '-')}</div>
                      </div>
                  </div>
               </div>
            </div>

            {/* Tips Note */}
            <div className={styles.neoStickyNote}>
               <div className={styles.neoStickyPin}></div>
               <div className={styles.neoStickyTitle}>TIPS CEPAT!</div>
               <ul className={styles.neoStickyList}>
                 <li>Tetap santai & bicara dengan jelas!</li>
                 <li>Berikan contoh konkret dari pengalaman Anda.</li>
                 <li>Tunjukkan antusiasme Anda.</li>
               </ul>
            </div>

            <button className={styles.neoStartBtnBig} onClick={() => setShowIntro(false)}>
              GO! MULAI SEKARANG
              <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>arrow_forward</span>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

