'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuestions } from '@/hooks/use-api'
import { useSpeechRecognition } from '@/hooks/use-speech'
import { submitAnswer, generateResult, startInterview } from '@/hooks/use-api'
import styles from './session.module.css'

const FALLBACK_QUESTIONS = [
  { id: 'q1', question_order: 1, question_text: 'Ceritakan pengalaman Anda saat harus menyelesaikan masalah di bawah tekanan. Langkah apa yang Anda ambil dan apa hasilnya?', question_type: 'behavioral' },
  { id: 'q2', question_order: 2, question_text: 'Berikan contoh saat Anda harus bekerja dengan tim yang memiliki pandangan berbeda.', question_type: 'behavioral' },
  { id: 'q3', question_order: 3, question_text: 'Ceritakan tentang proyek paling menantang yang pernah Anda kerjakan.', question_type: 'behavioral' },
  { id: 'q4', question_order: 4, question_text: 'Pernahkah Anda mengambil inisiatif yang tidak diminta atasan?', question_type: 'behavioral' },
  { id: 'q5', question_order: 5, question_text: 'Bagaimana Anda menangani feedback negatif dari atasan?', question_type: 'behavioral' },
]

export default function InterviewSessionPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const { data: apiQuestions, loading: questionsLoading } = useQuestions(id !== 'demo' ? id : null)
  
  const questions = id === 'demo' ? FALLBACK_QUESTIONS : (apiQuestions || [])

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

  // Start interview on mount
  useEffect(() => {
    if (!started && id !== 'demo') {
      startInterview(id).catch(() => {})
      setStarted(true)
    }
  }, [id, started])

  // Timer
  useEffect(() => {
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [])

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

  // Text-To-Speech Logic
  useEffect(() => {
    if (questions.length > 0 && currentQ < questions.length) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel() // Stop any previous speech
        const text = questions[currentQ].question_text
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = 'id-ID' // Indonesian voice
        utterance.onstart = () => setIsAiSpeaking(true)
        utterance.onend = () => setIsAiSpeaking(false)
        utterance.onerror = () => setIsAiSpeaking(false)
        
        // Small delay so UI can render first before speaking
        setTimeout(() => {
            window.speechSynthesis.speak(utterance)
        }, 500)
      }
    }
    
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [currentQ, questions])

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
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel() // stop AI speech when user starts talking
        setIsAiSpeaking(false)
      }
    } else {
      stopRecording()
    }
  }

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
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    try {
      if (transcript && id !== 'demo' && questions.length > 0) {
        const duration = answerStartTime
          ? Math.round((Date.now() - answerStartTime) / 1000)
          : 0
        await submitAnswer(id, questions[currentQ].id, transcript, duration)
      }
      if (id !== 'demo') {
        await generateResult(id)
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
      
      {/* ─── Top Overlay ─── */}
      <div className={styles.topBarUrl}>
        <span className="material-symbols-outlined" style={{ fontSize: '1rem', marginRight: '0.5rem' }}>lock</span>
        autoditerima.ai/interview/session?sessionId={id}
      </div>

      <div className={styles.userVideoTopRight}>
        <span className="material-symbols-outlined">person</span>
      </div>

      {/* ─── Center AI Stage ─── */}
      <div className={styles.centerStage}>
        <div className={`${styles.aiAvatarCircle} ${isAiSpeaking ? styles.aiAvatarSpeaking : ''}`}>
          <div className={styles.catAvatarDummy}>😺</div>
        </div>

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
            
            <p className={styles.micTestSubtitle}>Tes mic</p>
            <button className={styles.btnBlack} onClick={startRecording}>Izinkan Akses Mikrofon</button>
            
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
               <button className={styles.btnGrayDisabled} onClick={() => {setShowMicModal(false)}}>Ok, Mulai</button>
               <button className={styles.btnOutlineThin} onClick={() => setShowMicModal(false)}>Lewati</button>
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

    </div>
  )
}
