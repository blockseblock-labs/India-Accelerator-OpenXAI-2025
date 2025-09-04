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

  useEffect(() => {
    if (!isRunning) return

    const update = () => {
      if (endTimeRef.current) {
        const remaining = Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000))
        setTimeLeft(remaining)

        if (remaining <= 0) {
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
    <div className="flex flex-col h-[85vh] w-full max-w-6xl mx-auto text-white p-8">
      <h2 className="text-4xl font-bold text-center mb-10">⏳ Pomodoro Timer</h2>

      <div className="flex flex-1 items-center justify-between space-x-12">
        {/* LEFT: Big Timer Circle */}
        <div className="flex-1 flex justify-center">
          <div className="relative w-96 h-96"> {/* bigger circle */}
            <svg className="w-full h-full -rotate-90">
              <circle cx="192" cy="192" r="180" stroke="gray" strokeWidth="18" fill="transparent" className="opacity-20" />
              <circle
                cx="192"
                cy="192"
                r="180"
                stroke="url(#gradient)"
                strokeWidth="18"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 180}
                strokeDashoffset={(1 - progress / 100) * 2 * Math.PI * 180}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isStudy ? "#22d3ee" : "#f472b6"} />
                  <stop offset="100%" stopColor={isStudy ? "#3b82f6" : "#ec4899"} />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-6xl font-bold">
              {formatTime(timeLeft)}
              <p className="text-gray-400 text-lg mt-3">{isStudy ? "Focus time" : "Break time"}</p>
            </div>
          </div>
        </div>

        {/* RIGHT: Settings + Controls */}
        <div className="flex-1 flex flex-col space-y-8 bg-white/5 rounded-xl p-10 border border-white/10">
          {/* Inputs */}
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col">
              <label className="text-white mb-2">Study (min)</label>
              <input
                type="number"
                value={studyTime}
                onChange={(e) => setStudyTime(Number(e.target.value))}
                className="px-3 py-2 rounded text-center bg-white/10 text-white"
                disabled={isRunning}
              />
            </div>
            <div className="flex flex-col">
              <label className="text-white mb-2">Break (min)</label>
              <input
                type="number"
                value={breakTime}
                onChange={(e) => setBreakTime(Number(e.target.value))}
                className="px-3 py-2 rounded text-center bg-white/10 text-white"
                disabled={isRunning}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex space-x-4">
            {!isRunning ? (
              <button onClick={startTimer} className="flex-1 px-6 py-3 bg-green-600 rounded-lg hover:bg-green-700">
                Start
              </button>
            ) : (
              <button onClick={stopTimer} className="flex-1 px-6 py-3 bg-yellow-500 rounded-lg hover:bg-yellow-600">
                Stop
              </button>
            )}
            <button onClick={resetTimer} className="flex-1 px-6 py-3 bg-red-600 rounded-lg hover:bg-red-700">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
