'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import styles from './session.module.css'

const MOCK_QUESTIONS = [
  'Ceritakan pengalaman Anda saat harus menyelesaikan masalah di bawah tekanan. Langkah apa yang Anda ambil dan apa hasilnya?',
  'Berikan contoh saat Anda harus bekerja dengan tim yang memiliki pandangan berbeda.',
  'Ceritakan tentang proyek paling menantang yang pernah Anda kerjakan.',
  'Pernahkah Anda mengambil inisiatif yang tidak diminta atasan?',
  'Bagaimana Anda menangani feedback negatif dari atasan?',
]

export default function InterviewSessionPage() {
  const params = useParams()
  const id = params.id as string
  const [currentQ, setCurrentQ] = useState(0)
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [transcript, setTranscript] = useState('')

  // Timer
  useEffect(() => {
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')

  const handleSkip = () => {
    if (currentQ < MOCK_QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1)
      setTranscript('')
    }
  }

  const toggleRecording = () => {
    setRecording(!recording)
    if (!recording) {
      setTranscript('Saya memiliki pengalaman ketika saya harus menangani proyek yang sangat mendesak...')
    }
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
        <Link href={`/interview/${id}/result`} className={styles.endBtn}>
          <span className="material-symbols-outlined" style={{ fontSize: '1rem', marginRight: 4 }}>stop_circle</span>
          Akhiri
        </Link>
      </header>

      {/* ─── Main ─── */}
      <div className={styles.main}>
        {/* Left: AI Panel */}
        <div className={styles.aiPanel}>
          <div className={styles.questionCard}>
            <span className={styles.questionCount}>{currentQ + 1}/{MOCK_QUESTIONS.length}</span>
            <p className={styles.questionLabel}>Pertanyaan {currentQ + 1}</p>
            <p className={styles.questionText}>{MOCK_QUESTIONS[currentQ]}</p>
          </div>

          {/* Visualizer */}
          <div className={styles.visualizer}>
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className={styles.vizBar}
                style={{ animationDelay: `${i * 0.06}s`, height: recording ? undefined : 8, opacity: recording ? undefined : 0.15 }}
              />
            ))}
          </div>

          {/* Transcript */}
          <div className={styles.transcript}>
            <p className={styles.transcriptLabel}>Transkrip Live</p>
            <p className={styles.transcriptText}>
              {transcript || 'Tekan tombol mikrofon untuk mulai menjawab...'}
              {recording && <span className={styles.cursor} />}
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className={styles.controls}>
          <div
            className={recording ? styles.micButtonActive : styles.micButton}
            onClick={toggleRecording}
          >
            {recording && <div className={styles.micRing} />}
            <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: '#fff' }}>
              {recording ? 'stop' : 'mic'}
            </span>
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.controlCard}>
              <span className="material-symbols-outlined" style={{ color: 'var(--color-tertiary-container)' }}>speed</span>
              <div className={styles.controlDetail}>
                <p className={styles.controlLabel}>Kecepatan Bicara</p>
                <p className={styles.controlValue}>132 WPM</p>
              </div>
            </div>
            <div className={styles.controlCard}>
              <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary-container)' }}>record_voice_over</span>
              <div className={styles.controlDetail}>
                <p className={styles.controlLabel}>Kata Pengisi</p>
                <p className={styles.controlValue}>3</p>
              </div>
            </div>
          </div>

          <button className={styles.skipBtn} onClick={handleSkip}>
            Pertanyaan Selanjutnya →
          </button>
        </div>
      </div>
    </div>
  )
}
