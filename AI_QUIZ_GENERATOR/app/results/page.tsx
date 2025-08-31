'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SimpleNavbar from '../../components/SimpleNavbar'
import ResultCard from '../../components/ResultCard'

interface QuizResults {
  score: number
  totalQuestions: number
  feedback: string
  answers: { questionIndex: number; selected: string; correct: string; isCorrect: boolean }[]
  topic: string
  skillLevel: string
}

export default function ResultsPage() {
  const router = useRouter()
  const [results, setResults] = useState<QuizResults | null>(null)

  useEffect(() => {
    // Load results from sessionStorage
    const storedResults = sessionStorage.getItem('quizResults')
    if (!storedResults) {
      router.push('/')
      return
    }

    try {
      const data = JSON.parse(storedResults)
      setResults(data)
    } catch (error) {
      console.error('Error parsing results:', error)
      router.push('/')
    }
  }, [router])

  const handleRetake = () => {
    // Clear stored data and go back to setup
    sessionStorage.removeItem('quizData')
    sessionStorage.removeItem('quizResults')
    router.push('/quiz-setup')
  }

  const handleNewQuiz = () => {
    // Clear stored data and go to setup
    sessionStorage.removeItem('quizData')
    sessionStorage.removeItem('quizResults')
    router.push('/quiz-setup')
  }

  const handleGoHome = () => {
    // Clear stored data and go home
    sessionStorage.removeItem('quizData')
    sessionStorage.removeItem('quizResults')
    router.push('/')
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-xl text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-md"></div>
          <p>Loading results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      {/* Floating blobs */}
      <div className="floating-blob"></div>
      <div className="floating-blob"></div>
      <div className="floating-blob"></div>
      
      <SimpleNavbar title="Results" />
      
      <main className="pt-32 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Results Card */}
          <ResultCard
            score={results.score}
            totalQuestions={results.totalQuestions}
            feedback={results.feedback}
            onRetake={handleRetake}
            className="mb-lg"
          />

          {/* Quiz Summary */}
          <div className="glass-card p-lg mb-lg">
            <h3 className="text-xl font-semibold mb-md text-center">Quiz Summary</h3>
            
            <div className="grid md:grid-cols-2 gap-lg">
              <div>
                <h4 className="font-semibold mb-sm">Quiz Details</h4>
                <div className="space-y-xs text-sm text-text-secondary">
                  <div><strong>Topic:</strong> {results.topic}</div>
                  <div><strong>Level:</strong> {results.skillLevel}</div>
                  <div><strong>Questions:</strong> {results.totalQuestions}</div>
                  <div><strong>Score:</strong> {results.score}/{results.totalQuestions}</div>
                  <div><strong>Percentage:</strong> {((results.score / results.totalQuestions) * 100).toFixed(1)}%</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-sm">Performance Breakdown</h4>
                <div className="space-y-xs text-sm">
                  <div className="flex justify-between">
                    <span>Correct Answers:</span>
                    <span className="text-success font-semibold">
                      {results.answers.filter(a => a.isCorrect).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Incorrect Answers:</span>
                    <span className="text-error font-semibold">
                      {results.answers.filter(a => !a.isCorrect).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Accuracy:</span>
                    <span className="font-semibold">
                      {((results.answers.filter(a => a.isCorrect).length / results.totalQuestions) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-md justify-center">
            <button onClick={handleNewQuiz} className="btn btn-primary">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              New Quiz
            </button>
            
            <button onClick={handleRetake} className="btn btn-secondary">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              Retake Same Quiz
            </button>
            
            <button onClick={handleGoHome} className="btn btn-outline">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              Go Home
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
