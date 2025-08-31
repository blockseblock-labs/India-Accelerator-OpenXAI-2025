'use client'

import { useState, useEffect, useRef } from 'react'

export default function Pomodoro({ setLocked }: { setLocked: (val: boolean) => void }) {
  const [studyTime, setStudyTime] = useState(25)
  const [breakTime, setBreakTime] = useState(5)
  const [timeLeft, setTimeLeft] = useState(studyTime * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isStudy, setIsStudy] = useState(true)
  const endTimeRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const getDuration = (study: boolean) => (study ? studyTime : breakTime) * 60

  const startTimer = () => {
    const duration = getDuration(isStudy)
    endTimeRef.current = Date.now() + duration * 1000
    setIsRunning(true)
    setLocked(true)
  }

  const stopTimer = () => {
    setIsRunning(false)
    setLocked(false)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setIsStudy(true)
    setTimeLeft(getDuration(true))
    setLocked(false)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    endTimeRef.current = null
  }

  // Timer loop using requestAnimationFrame so it "catches up" after sleep
  useEffect(() => {
    if (!isRunning) return

    const update = () => {
      if (endTimeRef.current) {
        const remaining = Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000))
        setTimeLeft(remaining)

        if (remaining <= 0) {
          // Switch to next phase
          const nextIsStudy = !isStudy
          setIsStudy(nextIsStudy)
          const nextDuration = getDuration(nextIsStudy)
          setTimeLeft(nextDuration)
          endTimeRef.current = Date.now() + nextDuration * 1000
        }
      }
      rafRef.current = requestAnimationFrame(update)
    }

    rafRef.current = requestAnimationFrame(update)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isRunning, isStudy, studyTime, breakTime])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const totalTime = getDuration(isStudy)
  const progress = (timeLeft / totalTime) * 100

  return (
    <div className="flex flex-col items-center text-white space-y-6 w-full max-w-lg">
      <h2 className="text-3xl font-bold mb-2">⏳ Pomodoro Timer</h2>
      <p className="text-gray-400">{isStudy ? 'Focus on your work!' : 'Take a break ✨'}</p>

      {/* Progress Circle */}
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="96" cy="96" r="90"
            stroke="gray" strokeWidth="10"
            fill="transparent"
            className="opacity-20"
          />
          <circle
            cx="96" cy="96" r="90"
            stroke="url(#gradient)" strokeWidth="10"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 90}
            strokeDashoffset={(1 - progress / 100) * 2 * Math.PI * 90}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isStudy ? "#22d3ee" : "#f472b6"} />
              <stop offset="100%" stopColor={isStudy ? "#3b82f6" : "#ec4899"} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold">
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Inputs */}
      <div className="flex space-x-6 text-black">
        <div className="flex flex-col items-center">
          <label className="text-white mb-1">Study (min)</label>
          <input
            type="number"
            value={studyTime}
            onChange={(e) => setStudyTime(Number(e.target.value))}
            className="w-20 px-2 py-1 rounded text-center"
            disabled={isRunning}
          />
        </div>
        <div className="flex flex-col items-center">
          <label className="text-white mb-1">Break (min)</label>
          <input
            type="number"
            value={breakTime}
            onChange={(e) => setBreakTime(Number(e.target.value))}
            className="w-20 px-2 py-1 rounded text-center"
            disabled={isRunning}
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex space-x-4">
        {!isRunning ? (
          <button
            onClick={startTimer}
            className="px-6 py-2 bg-green-600 rounded-lg hover:bg-green-700"
          >
            Start
          </button>
        ) : (
          <button
            onClick={stopTimer}
            className="px-6 py-2 bg-yellow-500 rounded-lg hover:bg-yellow-600"
          >
            Stop
          </button>
        )}
        <button
          onClick={resetTimer}
          className="px-6 py-2 bg-red-600 rounded-lg hover:bg-red-700"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
