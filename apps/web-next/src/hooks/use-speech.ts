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

// Ensure TypeScript knows about the Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useSpeechRecognition(lang: string = 'id-ID'): SpeechRecognitionHook {
  const [transcript, setTranscript] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [hasSupport, setHasSupport] = useState(true)

  const recognitionRef = useRef<any>(null)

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

    recognition.onresult = (event: any) => {
      let currentTranscript = ''
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript
      }
      setTranscript(currentTranscript)
    }

    recognition.onerror = (event: any) => {
      if (event.error !== 'not-allowed') {
        console.error('Speech recognition error', event.error)
      }
      if (event.error === 'not-allowed') {
        setIsRecording(false)
      }
    }

    // Attempt to restart if it drops out unexpectedly
    recognition.onend = () => {
      // It stopped. But if we still think we are recording, it might have timed out
      // so we would need to check how to handle continuous strictly.
      // For now, let's just mark it as stopped. The frontend user can press mic again.
      // Or we can auto-restart. Let's auto-restart if isRecording is true.
      if (isRecordingRef.current) {
        try {
          recognition.start();
        } catch (e) {
          console.warn("Could not restart recognition automatically", e);
          setIsRecording(false);
        }
      } else {
        setIsRecording(false)
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [lang])

  // Need a ref for isRecording for the onend closure
  const isRecordingRef = useRef(isRecording)
  useEffect(() => {
    isRecordingRef.current = isRecording
  }, [isRecording])


  const startRecording = useCallback(() => {
    if (!recognitionRef.current) return
    try {
      recognitionRef.current.start()
      setIsRecording(true)
    } catch (e: any) {
      if (e.name !== 'NotAllowedError') {
        console.error("Failed to start speech recognition", e)
      }
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (!recognitionRef.current) return
    setIsRecording(false) // This will stop auto-restart in onend
    try {
      recognitionRef.current.stop()
    } catch (e) {
      console.error("Failed to stop speech recognition", e)
    }
  }, [])

  const resetTranscript = useCallback(() => {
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
