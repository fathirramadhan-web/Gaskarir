'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuestions, useInterview, startInterview, submitAnswer, getAnswerFeedback, generateResult, submitQnaQuestion, getExampleAnswer } from '@/hooks/use-api'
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
 
// Helper to clean up combined text and avoid repetitive fillers like "Baik, ... Baik, ..."
function cleanCombinedText(first: string | null, second: string | null): string {
  if (!first) return second || '';
  if (!second) return first || '';
  
  const fillers = ['Baik', 'Oke', 'Bagus', 'Sip', 'Ya', 'Ok', 'Great', 'Okay'];
  let trimmedFirst = first.trim();
  let trimmedSecond = second.trim();
  
  // If first already starts with a filler, check if second also starts with one and remove it
  for (const filler of fillers) {
    const fillerPattern = new RegExp(`^${filler}[,\\.\\s!]+`, 'i');
    const firstHasFiller = new RegExp(`^${filler}[,\\.\\s!]+`, 'i').test(trimmedFirst);
    
    if (firstHasFiller && fillerPattern.test(trimmedSecond)) {
      trimmedSecond = trimmedSecond.replace(fillerPattern, '');
      // Capitalize the first letter of the remaining text if needed
      if (trimmedSecond.length > 0) {
        trimmedSecond = trimmedSecond.charAt(0).toUpperCase() + trimmedSecond.slice(1);
      }
    }
  }

  // Clean repetitive "Terima kasih" or "Thank you" at the boundary
  if (/terima kasih/i.test(trimmedFirst) || /thank you/i.test(trimmedFirst)) {
    const tkPatterns = [
      /^Terima kasih(?:\s+banyak)?(?:,\s*[A-Za-z]+)?[,\.\s!]+/i,
      /^Thank you(?:\s+very much)?(?:,\s*[A-Za-z]+)?[,\.\s!]+/i
    ];
    for (const tkPattern of tkPatterns) {
      if (tkPattern.test(trimmedSecond)) {
        trimmedSecond = trimmedSecond.replace(tkPattern, '');
        if (trimmedSecond.length > 0) {
          trimmedSecond = trimmedSecond.charAt(0).toUpperCase() + trimmedSecond.slice(1);
        }
      }
    }
  }
  
  // Ensure there is a space and handle punctuation between them
  const separator = /[.!?]$/.test(trimmedFirst) ? ' ' : '. ';
  return `${trimmedFirst}${separator}${trimmedSecond}`;
}

export default function InterviewSessionPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const { data: apiQuestions, loading: questionsLoading } = useQuestions(id !== 'demo' ? id : null)
  const { data: interviewData, loading: interviewLoading } = useInterview(id !== 'demo' ? id : null)

  const [questions, setQuestions] = useState<any[]>(id === 'demo' ? FALLBACK_QUESTIONS : [])

  // Prevent re-access: redirect if interview is already completed or was previously in progress (refresh)
  useEffect(() => {
    if (id === 'demo' || interviewLoading || !interviewData) return
    
    if (interviewData.status === 'completed') {
      router.replace(`/interview/${id}/result`)
    } else if (interviewData.status === 'in_progress') {
      router.replace(`/interview/${id}/result`)
    }
  }, [id, interviewData, interviewLoading, router])
  
  useEffect(() => {
    if (apiQuestions && apiQuestions.length > 0 && questions.length === 0 && id !== 'demo') {
      setQuestions(apiQuestions)
    }
  }, [apiQuestions, id, questions.length])

  const [showIntro, setShowIntro] = useState(id !== 'demo')

  const [currentQ, setCurrentQ] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [answerStartTime, setAnswerStartTime] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [isAiSpeaking, setIsAiSpeaking] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)

  const [processingProgress, setProcessingProgress] = useState(0)
  const [showMicModal, setShowMicModal] = useState(true)
  
  const [greetingPlayed, setGreetingPlayed] = useState(false)
  const [activeGreeting, setActiveGreeting] = useState<string | null>(null)
  
  // Feedback state
  const [feedbackComment, setFeedbackComment] = useState<string | null>(null)
  const [feedbackSentiment, setFeedbackSentiment] = useState<string>('neutral')
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  
  // Real-time speech recognition
  const { transcript, isRecording, startRecording, stopRecording, resetTranscript, hasSupport } = useSpeechRecognition()
  const transcriptRef = useRef(transcript)
  useEffect(() => { transcriptRef.current = transcript }, [transcript])

  // Track metrics per question
  const [fillerCount, setFillerCount] = useState(0)
  const [wpm, setWpm] = useState(0)
  const [started, setStarted] = useState(false)
  const [userReady, setUserReady] = useState(false)
  const [isQnaMode, setIsQnaMode] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [isManuallyPaused, setIsManuallyPaused] = useState(false)
  
  // Mic Test State
  const [micLevel, setMicLevel] = useState(0)
  const [isMicActive, setIsMicActive] = useState(false)
  const [micTested, setMicTested] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  
  // Example Answer State
  const [exampleAnswer, setExampleAnswer] = useState<string | null>(null)
  const [isLoadingExample, setIsLoadingExample] = useState(false)
  const [showExampleModal, setShowExampleModal] = useState(false)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const skipNextSpeakRef = useRef(false)
  const isProcessingRef = useRef(false)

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
  const isRedirecting = id !== 'demo' && !interviewLoading && interviewData && (interviewData.status === 'in_progress' || interviewData.status === 'completed')

  useEffect(() => {
    if (submitting || isRedirecting) {
      setProcessingProgress(10)
      const interval = setInterval(() => {
        setProcessingProgress(p => {
          const next = p + Math.floor(Math.random() * 15)
          return next > 95 ? 95 : next
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [submitting, isRedirecting])

  // Generate consistent persona based on interview ID
  const generatedPersona = useMemo<Persona | null>(() => {
    if (!interviewData) return null
    
    return generateDynamicPersona(
      interviewData.job_title,
      interviewData.interview_type === 'technical' ? 'user' : 'hr',
      interviewData.question_count <= 5 ? 'santai' : interviewData.question_count <= 7 ? 'profesional' : 'teknis',
      (interviewData as any).language || 'id',
      id,
      interviewData.company_name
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

    utterance.onstart = () => {
      setIsAiSpeaking(true)
      setIsManuallyPaused(false)
    }
    utterance.onend = () => setIsAiSpeaking(false)
    utterance.onerror = () => setIsAiSpeaking(false)

    setIsAiSpeaking(true) // Set immediately to prevent auto-mic race
    window.speechSynthesis.speak(utterance)
  }, [interviewData?.language])

  const speakText = useCallback(async (text: string, gender: 'male' | 'female') => {
    // Stop any existing playback
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    setIsAiSpeaking(true) // Set immediately to prevent auto-mic race
    setIsManuallyPaused(false) // Reset pause state when AI starts talking

    // Brief delay to ensure state transitions are smooth
    await new Promise(resolve => setTimeout(resolve, 600))

    try {
      const voice = gender === 'female' ? 'shimmer' : 'onyx'
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text, 
          gender, 
          language: interviewData?.language || 'id' 
        }),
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

  // Greeting Logic
  useEffect(() => {
    if (showIntro || showMicModal || greetingPlayed || !generatedPersona || !interviewData) return

    const hour = new Date().getHours()
    let greeting = ''
    const isEn = interviewData?.language === 'en'

    if (isEn) {
      if (hour < 12) greeting = 'Good morning'
      else if (hour < 17) greeting = 'Good afternoon'
      else greeting = 'Good evening'
    } else {
      if (hour < 11) greeting = 'Selamat pagi'
      else if (hour < 15) greeting = 'Selamat siang'
      else if (hour < 19) greeting = 'Selamat sore'
      else greeting = 'Selamat malam'
    }

    const cleanNameId = generatedPersona.name.replace(/^(Bapak|Ibu)\s+/i, '')
    const cleanNameEn = generatedPersona.name.replace(/^(Bapak|Ibu|Mr\.|Ms\.)\s+/i, '')
    const jobTitle = interviewData?.job_title || 'yang dilamar'

    const introText = isEn 
      ? `${greeting}. Are you ready for the interview today? I am ${cleanNameEn}, ${generatedPersona.role}. We will discuss the ${jobTitle} position.`
      : `${greeting}. Apakah Anda siap untuk wawancara hari ini? Saya ${cleanNameId}, ${generatedPersona.role}, Kita akan membahas posisi ${jobTitle}.`

    setGreetingPlayed(true)
    setActiveGreeting(introText)
    console.log('[Interview] Triggering greeting speak')
    speakText(introText, generatedPersona.gender)
  }, [showIntro, showMicModal, greetingPlayed, generatedPersona, interviewData, speakText])

  // Text-To-Speech Logic Trigger — only fires on actual question changes
  const prevQRef = useRef<number | null>(null)
  useEffect(() => {
    if (showIntro || !userReady) return
    
    // Only trigger when currentQ actually changes (not on other dep changes)
    if (prevQRef.current === currentQ) return
    prevQRef.current = currentQ
    
    // Check if we should skip this automatic play (because handleNext handled it)
    if (skipNextSpeakRef.current) {
      console.log('[Interview] Skipping automatic question speak (handled manually)')
      skipNextSpeakRef.current = false
      return
    }

    if (questions.length > 0 && currentQ < questions.length) {
      const text = questions[currentQ].question_text
      const gender = generatedPersona?.gender || 'male'
      
      console.log('[Interview] Triggering question speak:', currentQ)
      speakText(text, gender)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQ, questions, showIntro, userReady, generatedPersona, speakText])
  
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

  const handleReady = useCallback(() => {
    if (userReady || isProcessingRef.current) return
    isProcessingRef.current = true
    console.log('[Interview] Transitioning to READY state')
    
    const isEn = interviewData?.language === 'en'
    const fallback = isEn ? "Great, let's start." : "Bagus, mari kita mulai."
    
    // Stop recording and show purple "responding" indicator
    stopRecording()
    resetTranscript()
    setLoadingFeedback(true)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    
    // Prevent automatic useEffect speak
    skipNextSpeakRef.current = true
    
    // Fetch dynamic acknowledgement from AI
    // NOTE: userReady stays false during fetch so greeting bubble stays visible
    fetch(`/api/interviews/${id}/acknowledge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interviewerName: generatedPersona?.name })
    })
    .then(res => res.json())
    .then(json => {
      const ack = json.data || fallback
      console.log('[Interview] Received dynamic acknowledgement:', ack)
      setFeedbackComment(ack)
      setLoadingFeedback(false)
      // Set userReady NOW — greeting disappears, bubble shows ack + question 1
      setUserReady(true)
      // Speak combined acknowledgement + first question
      if (questions.length > 0) {
        const combined = cleanCombinedText(ack, questions[0].question_text)
        speakText(combined, generatedPersona?.gender || 'male')
      }
    })
    .catch(() => {
      setFeedbackComment(fallback)
      setLoadingFeedback(false)
      setUserReady(true)
      if (questions.length > 0) {
        const combined = `${fallback} ${questions[0].question_text}`
        speakText(combined, generatedPersona?.gender || 'male')
      }
    })
    .finally(() => {
      isProcessingRef.current = false
    })
  }, [id, userReady, interviewData, generatedPersona, questions, speakText, stopRecording, resetTranscript])

  // Handle Voice Command "Siap" / "Ready" & Auto-Mic
  useEffect(() => {
    if (!transcript) return

    // Regular metrics
    const matches = transcript.match(/\b(um|uh|ah|eh|emm|hmm|erm|uhh|umm|anu)\b/gi)
    setFillerCount(matches ? matches.length : 0)
    
    const duration = answerStartTime ? Math.max(1, Math.round((Date.now() - answerStartTime) / 1000)) : 1
    const wordCount = transcript.trim().split(/\s+/).length
    setWpm(Math.round((wordCount / duration) * 60))
  }, [transcript, answerStartTime, userReady, resetTranscript])

  // Tracking refs to avoid infinite loops in auto-mic
  const isAiSpeakingRef = useRef(isAiSpeaking)
  const isRecordingRef = useRef(isRecording)
  useEffect(() => { isAiSpeakingRef.current = isAiSpeaking }, [isAiSpeaking])
  useEffect(() => { isRecordingRef.current = isRecording }, [isRecording])


  // Auto-start recording after AI finishes speaking
  useEffect(() => {
    // Only trigger when AI STOPS speaking
    if (isAiSpeaking) return

    const canListen = (userReady || greetingPlayed) && 
                      !isRecording && 
                      !isManuallyPaused && 
                      !loadingFeedback && 
                      !showIntro && 
                      !showMicModal && 
                      !submitting;

    if (canListen) {
       console.log('[Interview] Auto-starting mic after AI finished')
       // Small delay to ensure no echo from AI voice ends
       const timer = setTimeout(() => {
         // Double check state inside timeout to prevent race conditions
         if (!isAiSpeakingRef.current && !isRecordingRef.current) {
           startRecording()
           if (userReady) setAnswerStartTime(Date.now())
           resetTranscript()
         }
       }, 500)
       return () => clearTimeout(timer)
     }
     
  }, [isAiSpeaking, userReady, greetingPlayed, isRecording, loadingFeedback, showIntro, showMicModal, submitting, startRecording, resetTranscript])
  // Auto-stop recording when AI starts speaking
  useEffect(() => {
    if (isAiSpeaking && isRecording) {
      console.log('[Interview] Auto-stopping mic because AI started speaking')
      stopRecording()
    }
  }, [isAiSpeaking, isRecording, stopRecording])

  const toggleRecording = () => {
    if (!hasSupport) {
      alert('Browser Anda tidak mendukung Web Speech API. Silakan gunakan Google Chrome.')
      return
    }

    if (isAiSpeaking) return // Disable manual mic click while AI is talking

    if (!isRecording) {
      startRecording()
      setIsManuallyPaused(false)
      if (!answerStartTime) setAnswerStartTime(Date.now())
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
        setIsAiSpeaking(false)
      }
    } else {
      stopRecording()
      setIsManuallyPaused(true)
    }
  }

  // Silence Detection (Auto-Next)
  useEffect(() => {
    // Enable for greeting phase too, but only if greeting has actually been played
    // Added guards: !isAiSpeaking, !loadingFeedback, !submitting to prevent premature triggers
    if (
      !greetingPlayed || 
      !isRecording || 
      !transcript || 
      transcript.trim().length < 5 || 
      isAiSpeaking || 
      loadingFeedback || 
      submitting
    ) return

    const timer = setTimeout(() => {
      handleNextRef.current()
    }, 3000) // 3 seconds of silence

    return () => clearTimeout(timer)
  }, [transcript, isRecording, greetingPlayed, isAiSpeaking, loadingFeedback, submitting])

  const startMicTest = async () => {
    try {
      console.log('[MicTest] Requesting microphone permission...')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      micStreamRef.current = stream
      setIsMicActive(true) // Trigger re-render to hide the "Allow" button
      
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
        if (!analyserRef.current) return
        analyserRef.current.getByteFrequencyData(dataArray)
        let sum = 0
        for (let i = 0; i < dataArray.length; i++) {
           sum += dataArray[i]
        }
        const average = sum / dataArray.length
        const level = Math.min(100, Math.round((average / 128) * 100))
        setMicLevel(level)
        
        if (level > 5) setMicTested(true) // More sensitive detection
        
        animationFrameRef.current = requestAnimationFrame(updateLevel)
      }
      
      updateLevel()
      setMicError(null)
      console.log('[MicTest] Permission granted and visualizer started')
    } catch (err: any) {
      setIsMicActive(false)
      
      const isPermissionError = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
      if (!isPermissionError) {
        console.error('[MicTest] Unexpected error accessing microphone:', err)
      }
      
      if (isPermissionError) {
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

  const handleGenerateExample = async () => {
    if (questions.length === 0 || id === 'demo') return
    setIsLoadingExample(true)
    setShowExampleModal(true)
    setExampleAnswer(null) // clear previous
    try {
      const q = questions[currentQ]
      const res = await getExampleAnswer(id, q.question_text, q.question_type)
      setExampleAnswer(res.answer)
    } catch (err) {
      console.error(err)
      setExampleAnswer('Maaf, terjadi kesalahan saat generate contoh jawaban.')
    } finally {
      setIsLoadingExample(false)
    }
  }

  const handleNext = async () => {
    if (questions.length === 0 || isProcessingRef.current) return

    // If we are in the greeting phase, handle it separately (it has its own lock)
    if (!userReady) {
      const isReady = transcript.toLowerCase().match(/\b(siap|ready|go|mulai|oke|ok|yes|ya|setuju)\b/i)
      if (isReady) {
        handleReady()
      } else {
        // Just restart recording if no keyword found, giving user another chance
        stopRecording()
        resetTranscript()
        setTimeout(() => {
          startRecording()
        }, 500)
      }
      return
    }

    // LOCK ONLY HERE for regular answer processing
    isProcessingRef.current = true
    stopRecording()
    
    // Read latest transcript from ref to avoid stale closure issues
    const currentTranscript = transcriptRef.current

    if (isQnaMode) {
      setLoadingFeedback(true)
      try {
        const res = await submitQnaQuestion(id !== 'demo' ? id : 'demo', currentTranscript || '')
        setFeedbackComment(res.answer)
        speakText(res.answer, generatedPersona?.gender || 'male')
        if (res.shouldEnd) {
          setIsClosing(true)
        }
      } catch (err) {
        console.error('[Interview] QnA Failed', err)
        setFeedbackComment('Maaf, terjadi kesalahan. Kita cukupkan wawancaranya sampai di sini ya.')
        speakText('Maaf, terjadi kesalahan. Kita cukupkan wawancaranya sampai di sini ya.', generatedPersona?.gender || 'male')
        setIsClosing(true)
      } finally {
        setLoadingFeedback(false)
        resetTranscript()
        setAnswerStartTime(null)
        isProcessingRef.current = false
      }
      return
    }

    // Start showing purple responding indicator immediately
    if (currentTranscript && id !== 'demo') {
      setLoadingFeedback(true)
    }
    
    const duration = answerStartTime
      ? Math.round((Date.now() - answerStartTime) / 1000)
      : 0

    console.log('[Interview] handleNext: processing Q', currentQ, '| transcript length:', currentTranscript?.length, '| id:', id)

    // Submit answer
    if (currentTranscript && id !== 'demo') {
      try {
        await submitAnswer(id, questions[currentQ].id, currentTranscript, duration)
        console.log('[Interview] handleNext: answer submitted successfully')
      } catch (err) {
        console.error('Failed to submit answer:', err)
      }
    }

    const isLastQuestionValue = (currentQ + 1) >= (interviewData?.question_count || 5)
    
    // Get AI feedback — bubble stays on current question during this loading
    let fbComment: string | null = null
    let nextQuestionItem: any = null
    if (currentTranscript && id !== 'demo') {
      console.log('[Interview] handleNext: fetching feedback...')
      try {
        const fb = await getAnswerFeedback(
          id,
          questions[currentQ].question_text,
          questions[currentQ].question_type,
          currentTranscript,
          duration,
          isLastQuestionValue,
          currentQ
        )
        fbComment = fb.comment
        setFeedbackSentiment(fb.sentiment || 'neutral')
        nextQuestionItem = fb.nextQuestion
        setLoadingFeedback(false)
        console.log('[Interview] handleNext: feedback received:', fbComment?.substring(0, 50))
      } catch (err) {
        console.error('[Interview] handleNext: feedback FAILED:', err)
        setLoadingFeedback(false)
      }
    } else {
      console.log('[Interview] handleNext: skipping feedback (demo or no transcript)', { transcript: currentTranscript?.length, id })
    }

    // Attempt to append new question to local state before incrementing currentQ
    if (nextQuestionItem) {
      setQuestions(prev => [...prev, nextQuestionItem])
    }

    // Re-evaluate if we have a next question using updated length if appended
    const hasNextQuestion = (currentQ + 1) < (questions.length + (nextQuestionItem ? 1 : 0))
    const nextQIndex = currentQ + 1
    const gender = generatedPersona?.gender || 'male'

    if (fbComment && hasNextQuestion) {
      // Set feedback + advance to next question atomically
      // Bubble will show: feedback + next question text
      console.log('[Interview] handleNext: showing feedback + Q', nextQIndex)
      skipNextSpeakRef.current = true
      setFeedbackComment(fbComment)
      setCurrentQ(nextQIndex)
      
      const upcomingText = nextQuestionItem ? nextQuestionItem.question_text : questions[nextQIndex]?.question_text
      // Speak combined: feedback then next question
      const combinedText = cleanCombinedText(fbComment, upcomingText)
      speakText(combinedText, gender)
    } else if (fbComment) {
      // Last question — transition to QnA
      console.log('[Interview] handleNext: last question, transitioning to QnA')
      const closingPrompt = interviewData?.language === 'en' 
        ? "That was the last question. Do you have any questions for me?" 
        : "Itu tadi pertanyaan terakhir. Apakah Anda memiliki pertanyaan untuk saya terkait posisi atau perusahaan ini?"
      
      const combinedText = cleanCombinedText(fbComment, closingPrompt)
      skipNextSpeakRef.current = true
      setFeedbackComment(combinedText)
      speakText(combinedText, gender)
      setIsQnaMode(true)
    } else {
      // No feedback (demo or error) — just move to next normally
      console.log('[Interview] handleNext: NO feedback, advancing to Q', nextQIndex)
      setFeedbackComment(null)
      if (hasNextQuestion) {
        setCurrentQ(nextQIndex)
      }
    }

    // Reset for next answer
    resetTranscript()
    setAnswerStartTime(null)
    setExampleAnswer(null)
    setShowExampleModal(false)
    isProcessingRef.current = false
  }

  // Keep a ref to the latest handleNext so silence detection always calls the current version
  const handleNextRef = useRef(handleNext)
  useEffect(() => { handleNextRef.current = handleNext })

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

  // Automatically end interview when AI finishes saying goodbye (QnA end)
  useEffect(() => {
    // Need to use the ref value of isAiSpeaking if we rely on the state, or standard deps.
    if (isClosing && !isAiSpeaking && !submitting) {
      confirmEnd()
    }
  }, [isClosing, isAiSpeaking, submitting])

  const currentQuestionText = isQnaMode ? '' : (questions[currentQ]?.question_text || 'Memuat pertanyaan...')

  // Block render while checking interview status to prevent intro flash on refresh
  if (id !== 'demo' && (interviewLoading || !interviewData || interviewData.status === 'in_progress' || interviewData.status === 'completed')) {
    // Show the Neo-Brutalist loading screen matching the result page
    return (
      <div style={{ background: '#fafafa', minHeight: '100vh', fontFamily: 'var(--font-headline)', color: '#000' }}>
        <nav style={{ padding: '1rem 2rem', borderBottom: '4px solid #000', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
            {/* Minimal logo without using next/image to avoid import issues if not already imported */}
            <div style={{ width: '32px', height: '32px', border: '2px solid #000', borderRadius: '4px', boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '10px' }}>L</div>
            LATVIEW
          </div>
        </nav>
        <div style={{ padding: '4rem 2rem', display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: '#fff', border: '4px solid #000', padding: '3rem', width: '100%', maxWidth: '800px', boxShadow: '12px 12px 0px 0px #000' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem', textTransform: 'uppercase' }}>
              {isRedirecting ? 'MEMUAT HASIL...' : 'MEMUAT DATA...'}
            </h1>
            <p style={{ fontSize: '1.25rem', color: '#4b5563', fontWeight: 600 }}>Mohon tunggu sebentar.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      


      <div className={styles.userVideoTopRight}>
        <span className="material-symbols-outlined" translate="no">person</span>
      </div>

      {/* ─── Center AI Stage ─── */}
      <div className={styles.centerStage}>
        <div 
          className={`${styles.aiAvatarCircle} ${isAiSpeaking ? styles.aiAvatarSpeaking : ''}`}
          style={{ borderColor: generatedPersona?.avatarColor || 'var(--color-primary)' }}
        >
          {generatedPersona ? (
            <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: generatedPersona.avatarColor }} translate="no">
              {generatedPersona.avatarIcon}
            </span>
          ) : (
            <div className={styles.catAvatarDummy}>😺</div>
          )}
        </div>
        


        <div className={styles.chatBubble}>
          {questionsLoading ? 'Memuat pertanyaan...' : 
           (!userReady && activeGreeting) ? activeGreeting : 
           feedbackComment ? cleanCombinedText(feedbackComment, currentQuestionText) :
           currentQuestionText}
        </div>

        {showExampleModal && (
          <div className={styles.examplePanel}>
            <div className={styles.exampleHeader}>
              <span>💡 Contoh Jawaban</span>
              <button onClick={() => setShowExampleModal(false)}>
                <span className="material-symbols-outlined" translate="no">close</span>
              </button>
            </div>
            <div className={styles.exampleContent}>
              {isLoadingExample ? (
                <div style={{ textAlign: 'center', padding: '1rem' }}>
                  <div className={`${styles.liveDotSmall} ${styles.dotResponding}`} style={{ margin: '0 auto 0.5rem' }} />
                  Sedang memikirkan contoh jawaban terbaik...
                </div>
              ) : (
                exampleAnswer
              )}
            </div>
          </div>
        )}

      </div>

      <div className={styles.listeningIndicator}>
        <div className={`${styles.liveDotSmall} ${
          isRecording ? styles.dotListening :
          loadingFeedback ? styles.dotResponding :
          isAiSpeaking ? styles.dotSpeaking :
          ''
        }`} />
        {isRecording ? 'Pewawancara mendengarkan...' :
         loadingFeedback ? 'Pewawancara merespon...' :
         isAiSpeaking ? 'Pewawancara berbicara...' :
         !userReady ? (greetingPlayed ? 'Katakan "Siap" atau klik tombol Mulai (Play)' : 'Pewawancara menyapa...') :
         'Tekan tombol mikrofon di bawah'}
      </div>

      {/* ─── Bottom Controls ─── */}
      <div className={styles.bottomControlPill}>
        <button className={styles.controlPillBtn} title="Info">
          <span className="material-symbols-outlined" translate="no">info</span>
        </button>
        <button 
          className={styles.controlPillBtn} 
          title="Contoh Jawaban"
          onClick={handleGenerateExample}
          disabled={!userReady || isQnaMode || isLoadingExample || isProcessingRef.current}
        >
          <span className="material-symbols-outlined" translate="no">lightbulb</span>
        </button>
        {!userReady && greetingPlayed ? (
          <button 
            className={`${styles.controlPillBtn} ${styles.btnBlue}`} 
            onClick={handleReady}
            title="Mulai Wawancara"
          >
            <span className="material-symbols-outlined" translate="no">play_arrow</span>
          </button>
        ) : (
          <button className={`${styles.controlPillBtn} ${styles.btnBlue}`} title="Chat">
            <span className="material-symbols-outlined" translate="no">chat</span>
          </button>
        )}
        
        <button 
          className={`${styles.controlPillBtn} ${!isRecording && !isAiSpeaking ? styles.btnRed : ''} ${isAiSpeaking ? styles.btnDisabled : ''}`} 
          onClick={toggleRecording}
          disabled={isAiSpeaking}
          title={isAiSpeaking ? 'Pewawancara sedang bicara' : (isRecording ? 'Matikan Mikrofon' : 'Nyalakan Mikrofon')}
        >
          <span className="material-symbols-outlined" translate="no">
            {isAiSpeaking ? 'volume_up' : (isRecording ? 'mic' : 'mic_off')}
          </span>
        </button>

        <button 
          className={styles.controlPillBtn} 
          title="camera"
          style={{ cursor: 'default', opacity: 0.6 }}
        >
          <span className="material-symbols-outlined" translate="no">videocam_off</span>
        </button>

        <button 
          className={`${styles.controlPillBtn} ${styles.btnRed}`} 
          onClick={handleEnd}
          disabled={submitting}
          title="Akhiri Wawancara"
        >
          <span className="material-symbols-outlined" translate="no">close</span>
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
                 {[...Array(14)].map((_, i) => {
                   const isActive = isMicActive && micLevel > (i * 2)
                   return (
                     <div 
                       key={i} 
                       className={styles.visualizerDot} 
                       style={{ 
                         opacity: isActive ? 1 : 0.2,
                         transform: `scale(${isActive ? 1 + (micLevel / 100) * 0.5 : 1})`,
                         backgroundColor: isActive ? '#10b981' : '#e5e7eb'
                       }} 
                     />
                   )
                 })}
              </div>

              {!isMicActive ? (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                  {micError && (
                    <div className={styles.micErrorBox}>
                       <span className="material-symbols-outlined" translate="no">warning</span>
                       <p>{micError}</p>
                    </div>
                  )}
                  <button className={styles.btnBlack} onClick={startMicTest}>
                    <span className="material-symbols-outlined" style={{ marginRight: '0.5rem' }} translate="no">mic</span>
                    {micError ? 'Coba Lagi' : 'Izinkan & Tes Mic'}
                  </button>
                </div>
              ) : (
                <div className={styles.micStatusTag}>
                   <span className="material-symbols-outlined" style={{ color: micTested ? '#10b981' : '#f59e0b' }} translate="no">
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
              <span className="material-symbols-outlined" translate="no">arrow_back</span> Back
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
                         <span className="material-symbols-outlined" style={{ color: '#000' }} translate="no">{interviewLoading ? 'sync' : (generatedPersona?.avatarIcon || 'person')}</span>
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
              <span className="material-symbols-outlined" style={{ fontSize: '2rem' }} translate="no">arrow_forward</span>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

