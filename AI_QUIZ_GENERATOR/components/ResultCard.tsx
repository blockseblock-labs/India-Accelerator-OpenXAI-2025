'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'

interface ResultCardProps {
  score: number
  totalQuestions: number
  feedback: string
  onRetake: () => void
  className?: string
}

export default function ResultCard({ 
  score, 
  totalQuestions, 
  feedback, 
  onRetake, 
  className = '' 
}: ResultCardProps) {
  const percentage = (score / totalQuestions) * 100

  useEffect(() => {
    // Trigger confetti animation
    const duration = 3000
    const animationEnd = Date.now() + duration

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min
    }

    const confettiAnimation = () => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) return

      const particleCount = 50 * (timeLeft / duration)

      confetti({
        particleCount,
        spread: 70,
        origin: { y: 0.6 }
      })

      requestAnimationFrame(confettiAnimation)
    }

    confettiAnimation()
  }, [])

  const getScoreMessage = () => {
    if (percentage >= 90) return "🎉 Outstanding! You're a master!"
    if (percentage >= 80) return "🌟 Excellent work! You're doing great!"
    if (percentage >= 70) return "👍 Good job! Keep it up!"
    if (percentage >= 60) return "📚 Not bad! Room for improvement."
    return "💪 Keep practicing! You'll get better!"
  }

  const getScoreColor = () => {
    if (percentage >= 80) return 'text-success'
    if (percentage >= 60) return 'text-warning'
    return 'text-error'
  }

  return (
    <div className={`glass-card p-xl text-center ${className}`}>
      <div className="mb-lg">
        <h2 className="text-3xl font-bold mb-sm">Quiz Complete!</h2>
        <p className="text-lg text-text-secondary">{getScoreMessage()}</p>
      </div>

      <div className="mb-lg">
        <div className="text-6xl font-bold mb-sm" style={{ 
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          {score}/{totalQuestions}
        </div>
        <div className={`text-2xl font-semibold ${getScoreColor()}`}>
          {percentage.toFixed(1)}%
        </div>
      </div>

      <div className="glass-card p-md mb-lg">
        <h3 className="font-semibold mb-sm">AI Feedback</h3>
        <p className="text-text-secondary">{feedback}</p>
      </div>

      <button onClick={onRetake} className="btn btn-primary">
        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20" className="mr-2">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
        Take Another Quiz
      </button>
    </div>
  )
}
