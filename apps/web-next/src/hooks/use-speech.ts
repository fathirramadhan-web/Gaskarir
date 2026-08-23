'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface SpeechRecognitionHook {
  transcript: string
  isRecording: boolean
  startRecording: () => void
  stopRecording: () => void
  resetTranscript: () => void
  hasSupport: boolean
}

// Speech Recognition types
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent {
  error: string
}

interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onstart: (() => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance
}

// Ensure TypeScript knows about the Web Speech API
declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionConstructor
    webkitSpeechRecognition: SpeechRecognitionConstructor
  }
}

export function useSpeechRecognition(lang: string = 'id-ID'): SpeechRecognitionHook {
  const [transcript, setTranscript] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [hasSupport, setHasSupport] = useState(true)

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const accumulatedRef = useRef('')
  const transcriptRef = useRef('')

  // Sync transcript to ref just in case
  useEffect(() => { transcriptRef.current = transcript }, [transcript])
  // Internal ref to track the actual state of the recognition engine
  // This helps avoid "InvalidStateError: recognition has already started"
  const internalIsActiveRef = useRef(false)
  const sessionConsumedIndexRef = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setHasSupport(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      // Build transcript ONLY from final results, tracking which result indexes
      // we've already consumed. event.results is cumulative across the session;
      // re-reading everything each event (old behavior) duplicated phrases
      // exponentially ("sayasaya mengharapkansaya mengharapkan...") and broke
      // scoring. Interim results are shown but never merged into the base.
      let finalized = ''
      for (let i = sessionConsumedIndexRef.current; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalized += result[0].transcript + ' '
          sessionConsumedIndexRef.current = i + 1
        }
      }
      if (finalized) {
        accumulatedRef.current = (accumulatedRef.current + ' ' + finalized).trim()
      }
      // Live view: committed finals + current interim tail
      let interim = ''
      for (let i = sessionConsumedIndexRef.current; i < event.results.length; i++) {
        interim += event.results[i][0].transcript
      }
      const newTranscript = (accumulatedRef.current + ' ' + interim).trim()
      setTranscript(newTranscript)
      transcriptRef.current = newTranscript
    }

    recognition.onstart = () => {
      internalIsActiveRef.current = true
      setIsRecording(true)
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const isCommonError = 
        event.error === 'not-allowed' || 
        event.error === 'no-speech' || 
        event.error === 'aborted' ||
        event.error === 'network';

      if (!isCommonError) {
        console.error('Speech recognition error:', event.error)
      } else {
        console.warn('Speech recognition warning:', event.error)
      }

      if (event.error === 'not-allowed' || event.error === 'network') {
        setIsRecording(false)
        internalIsActiveRef.current = false
      }
    }

    // Attempt to restart if it drops out unexpectedly
    recognition.onend = () => {
      internalIsActiveRef.current = false
      accumulatedRef.current = transcriptRef.current
      sessionConsumedIndexRef.current = 0
      
      // Auto-restart if we intended to keep recording (isRecordingRef is the intent)
      // BUT don't restart if there was a network error (let the UI handle retry)
      if (isRecordingRef.current) {
        console.warn('[Speech] Recognition ended unexpectedly')
        const timer = setTimeout(() => {
          if (isRecordingRef.current && !internalIsActiveRef.current) {
            try {
              recognition.start()
              internalIsActiveRef.current = true
            } catch (e: unknown) {
              const error = e as { name?: string }
              if (error.name !== 'InvalidStateError') {
                console.warn("[Speech] Could not restart recognition automatically:", e)
                setIsRecording(false)
              }
            }
          }
        }, 300) // Small delay before restart
        return () => clearTimeout(timer)
      } else {
        setIsRecording(false)
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {}
        internalIsActiveRef.current = false
      }
    }
  }, [lang])

  // Need a ref for isRecording for the onend closure
  const isRecordingRef = useRef(isRecording)
  useEffect(() => {
    isRecordingRef.current = isRecording
  }, [isRecording])


  const startRecording = useCallback(() => {
    if (!recognitionRef.current || internalIsActiveRef.current) return
    
    try {
      recognitionRef.current.start()
      // Note: we don't set setIsRecording(true) here, 
      // we wait for onstart to set it to ensure sync with engine
    } catch (e: unknown) {
      const error = e as { name?: string }
      if (error.name === 'InvalidStateError') {
        // Already started, we can just sync the state
        setIsRecording(true)
        internalIsActiveRef.current = true
      } else if (error.name !== 'NotAllowedError') {
        console.error("Failed to start speech recognition:", e)
      }
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (!recognitionRef.current || !internalIsActiveRef.current) {
      // If we are not active but the state says we are, sync it
      if (isRecording) setIsRecording(false)
      return
    }

    setIsRecording(false) // This will stop auto-restart in onend
    try {
      recognitionRef.current.stop()
    } catch (e) {
      // If it fails to stop because it's already stopped, ignore it
    } finally {
      internalIsActiveRef.current = false
    }
  }, [isRecording])

  const resetTranscript = useCallback(() => {
    accumulatedRef.current = ''
    sessionConsumedIndexRef.current = 0
    transcriptRef.current = ''
    setTranscript('')
  }, [])

  return {
    transcript,
    isRecording,
    startRecording,
    stopRecording,
    resetTranscript,
    hasSupport,
  }
}
