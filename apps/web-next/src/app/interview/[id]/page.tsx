'use client'

import { useState, useEffect, useCallback } from 'react'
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

  const { data: apiQuestions } = useQuestions(id)
  const questions = apiQuestions && apiQuestions.length > 0 ? apiQuestions : FALLBACK_QUESTIONS

  const [currentQ, setCurrentQ] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [answerStartTime, setAnswerStartTime] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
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
      // Start recording
      startRecording()
      setAnswerStartTime(Date.now())
      resetTranscript()
      setFillerCount(0)
      setWpm(0)
    } else {
      // Stop recording
      stopRecording()
    }
  }

  const handleNext = async () => {
    // Submit current answer if we have transcript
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

    // Move to next question or finish
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1)
      resetTranscript()
      stopRecording()
      setAnswerStartTime(null)
    }
  }

  const handleEnd = async () => {
    setSubmitting(true)
    try {
      // Submit last answer if needed
      if (transcript && id !== 'demo') {
        const duration = answerStartTime
          ? Math.round((Date.now() - answerStartTime) / 1000)
          : 0
        await submitAnswer(id, questions[currentQ].id, transcript, duration)
      }

      // Generate result
      if (id !== 'demo') {
        await generateResult(id)
      }
    } catch (err) {
      console.error('Failed to complete interview:', err)
    }
    setSubmitting(false)
    router.push(`/interview/${id}/result`)
  }

  return (
    <div className={styles.page}>
      {/* ─── Header ─── */}
      <header className={styles.header}>
        <span className={styles.brand}>LATVIEW</span>
        <div className={styles.timer}>
          <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: '#DC2626' }}>radio_button_checked</span>
          <span className={styles.timerValue}>{mins}:{secs}</span>
          <span className={styles.liveBadge}>Live</span>
        </div>
        <button className={styles.endBtn} onClick={handleEnd} disabled={submitting}>
          <span className="material-symbols-outlined" style={{ fontSize: '1rem', marginRight: 4 }}>stop_circle</span>
          {submitting ? 'Memproses...' : 'Akhiri'}
        </button>
      </header>

      {/* ─── Main ─── */}
      <div className={styles.main}>
        {/* Left: AI Panel */}
        <div className={styles.aiPanel}>
          <div className={styles.questionCard}>
            <span className={styles.questionCount}>{currentQ + 1}/{questions.length}</span>
            <p className={styles.questionLabel}>Pertanyaan {currentQ + 1}</p>
            <p className={styles.questionText}>{questions[currentQ].question_text}</p>
          </div>

          {/* Visualizer */}
          <div className={styles.visualizer}>
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className={styles.vizBar}
                style={{ animationDelay: `${i * 0.06}s`, height: isRecording ? undefined : 8, opacity: isRecording ? undefined : 0.15 }}
              />
            ))}
          </div>

          {/* Transcript */}
          <div className={styles.transcript}>
            <p className={styles.transcriptLabel}>Transkrip Live</p>
            <p className={styles.transcriptText}>
              {transcript || 'Tekan tombol mikrofon untuk mulai menjawab...'}
              {isRecording && <span className={styles.cursor} />}
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className={styles.controls}>
          <div
            className={isRecording ? styles.micButtonActive : styles.micButton}
            onClick={toggleRecording}
          >
            {isRecording && <div className={styles.micRing} />}
            <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: '#fff' }}>
              {isRecording ? 'stop' : 'mic'}
            </span>
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.controlCard}>
              <span className="material-symbols-outlined" style={{ color: 'var(--color-tertiary-container)' }}>speed</span>
              <div className={styles.controlDetail}>
                <p className={styles.controlLabel}>Kecepatan Bicara</p>
                <p className={styles.controlValue}>{wpm || '—'} WPM</p>
              </div>
            </div>
            <div className={styles.controlCard}>
              <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary-container)' }}>record_voice_over</span>
              <div className={styles.controlDetail}>
                <p className={styles.controlLabel}>Kata Pengisi</p>
                <p className={styles.controlValue}>{fillerCount}</p>
              </div>
            </div>
          </div>

          <button
            className={styles.skipBtn}
            onClick={handleNext}
            disabled={submitting || currentQ >= questions.length - 1}
          >
            {submitting ? 'Menyimpan...' : 'Pertanyaan Selanjutnya →'}
          </button>
        </div>
      </div>
    </div>
  )
}
