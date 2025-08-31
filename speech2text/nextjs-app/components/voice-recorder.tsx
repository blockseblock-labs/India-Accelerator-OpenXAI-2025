'use client'

import React, { useState, useRef } from 'react'
import { Mic, Square, Play, Pause } from 'lucide-react'

const VoiceRecorder: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [audioURL, setAudioURL] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [transcript, setTranscript] = useState<string>("")
  const [analysis, setAnalysis] = useState<string>("")
  const [loading, setLoading] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)

      audioChunksRef.current = []
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        const url = URL.createObjectURL(audioBlob)
        setAudioURL(url)
        setIsRecording(false)
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setAudioURL(null)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Unable to access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const sendToTranscribe = async () => {
    if (!audioURL) return
    setLoading(true)
    setTranscript("")
    setAnalysis("")

    const blob = await fetch(audioURL).then(r => r.blob())
    const formData = new FormData()
    formData.append("audio", blob, "recording.wav")

    try {
      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      setTranscript(data.transcription || "No transcript")
      setAnalysis(data.analysis || "No analysis")
    } catch (error) {
      console.error("Transcription error:", error)
      setTranscript("Error during transcription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Recording Controls */}
      <div className="flex justify-center space-x-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-full transition-colors"
          >
            <Mic size={20} />
            <span>Start Recording</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center space-x-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-full transition-colors"
          >
            <Square size={20} />
            <span>Stop Recording</span>
          </button>
        )}
      </div>

      {/* Playback Controls */}
      {audioURL && (
        <div className="space-y-4">
          <audio
            ref={audioRef}
            src={audioURL}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />

          <div className="flex justify-center space-x-4">
            {!isPlaying ? (
              <button
                onClick={playAudio}
                className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-full transition-colors"
              >
                <Play size={20} />
                <span>Play Recording</span>
              </button>
            ) : (
              <button
                onClick={pauseAudio}
                className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full transition-colors"
              >
                <Pause size={20} />
                <span>Pause</span>
              </button>
            )}
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <p className="text-white text-sm text-center opacity-80">
              Recording saved! You can play it back, transcribe it, or record a new one.
            </p>
          </div>

          {/* Transcribe Button */}
          <div className="flex justify-center">
            <button
              onClick={sendToTranscribe}
              disabled={loading}
              className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full transition-colors"
            >
              {loading ? "Transcribing..." : "Transcribe Recording"}
            </button>
          </div>

          {/* Transcript & Analysis */}
          {(transcript || analysis) && (
            <div className="bg-black/20 rounded-lg p-4 text-white space-y-2">
              <div>
                <h3 className="font-bold">Transcript:</h3>
                <p>{transcript}</p>
              </div>
              <div>
                <h3 className="font-bold">Analysis:</h3>
                <p>{analysis}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default VoiceRecorder
