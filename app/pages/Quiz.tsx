'use client'
import { useState, useEffect } from 'react'

interface QuizQuestion {
  question: string
  options: string[]
  correct: number
  explanation: string
}

export default function Quiz({ setLocked }: { setLocked: (v: boolean) => void }) {
  const [quizText, setQuizText] = useState('')
  const [quiz, setQuiz] = useState<QuizQuestion[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(false)

  // Unlock if quiz is finished or cleared
  useEffect(() => {
    if (showResults || quiz.length === 0) {
      setLocked(false)
    }
  }, [showResults, quiz, setLocked])

  const generateQuiz = async () => {
    if (!quizText.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: quizText })
      })
      const data = await response.json()
      if (data.quiz) {
        setQuiz(data.quiz)
        setCurrentQuestion(0)
        setSelectedAnswer(null)
        setShowResults(false)
        setScore(0)
        setLocked(true) // 🔒 lock when quiz starts
      }
    } catch (error) {
      console.error('Error generating quiz:', error)
    }
    setLoading(false)
  }

  const selectAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null) return
    setSelectedAnswer(answerIndex)

    if (answerIndex === quiz[currentQuestion].correct) {
      setScore(score + 1)
    }
  }

  const nextQuestion = () => {
    if (currentQuestion < quiz.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
    } else {
      setShowResults(true)
    }
  }

  const progress =
    quiz.length > 0 ? ((currentQuestion + 1) / quiz.length) * 100 : 0

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full px-8 py-12">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-cyan-900 to-indigo-900 -z-10" />

      <h2 className="text-4xl font-extrabold text-white mb-10 tracking-wide">
        📝 Quiz Arena
      </h2>

      {/* BEFORE QUIZ */}
      {quiz.length === 0 && !showResults ? (
        <div className="w-full max-w-3xl">
          <textarea
            value={quizText}
            onChange={(e) => setQuizText(e.target.value)}
            placeholder="Paste text here and I'll create a quiz for you..."
            className="w-full h-40 p-4 bg-white/10 text-white placeholder-white/50 
                       focus:ring-2 focus:ring-cyan-400 border border-white/20 
                       rounded-lg shadow-sm"
          />
          <button
            onClick={generateQuiz}
            disabled={loading || !quizText.trim()}
            className="mt-6 w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 
                       text-white font-semibold rounded-lg shadow-md 
                       hover:from-cyan-600 hover:to-blue-700 transition-all 
                       disabled:opacity-50"
          >
            {loading ? 'Creating Quiz...' : 'Create Quiz 🚀'}
          </button>
        </div>
      ) : showResults ? (
        /* RESULTS */
        <div className="flex flex-col items-center justify-center text-center text-white max-w-2xl">
          <h3 className="text-5xl font-extrabold text-cyan-400 mb-6">
            🎉 Quiz Complete!
          </h3>
          <p className="text-2xl mb-6">
            You scored <span className="font-bold text-green-400">{score}</span> / {quiz.length}{' '}
            <span className="italic">
              ({Math.round((score / quiz.length) * 100)}%)
            </span>
          </p>
          <button
            onClick={() => {
              setQuiz([])
              setShowResults(false)
              setScore(0)
              setCurrentQuestion(0)
              setSelectedAnswer(null)
            }}
            className="px-8 py-3 bg-gradient-to-r from-pink-500 to-red-600 
                       text-white font-semibold rounded-lg shadow-md hover:from-pink-600 hover:to-red-700"
          >
            Take Another Quiz 🔄
          </button>
        </div>
      ) : (
        /* QUIZ LAYOUT */
        <div className="w-full max-w-4xl flex flex-col space-y-8">
          {/* Progress */}
          <div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-center text-white/70 text-sm mt-2">
              Question {currentQuestion + 1} of {quiz.length}
            </p>
          </div>

          {/* Question */}
          <div className="w-full py-6 px-6 bg-white/10 rounded-lg shadow-sm text-center border border-white/20">
            <h3 className="text-2xl font-bold text-white">
              {quiz[currentQuestion]?.question}
            </h3>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quiz[currentQuestion]?.options.map((option, index) => (
              <button
                key={index}
                onClick={() => selectAnswer(index)}
                disabled={selectedAnswer !== null}
                className={`p-5 text-center text-lg font-medium transition-all text-white rounded-lg shadow-sm
                  ${
                    selectedAnswer === null
                      ? 'bg-white/20 hover:bg-white/30'
                      : selectedAnswer === index
                      ? index === quiz[currentQuestion].correct
                        ? 'bg-green-600'
                        : 'bg-red-600'
                      : index === quiz[currentQuestion].correct
                      ? 'bg-green-600'
                      : 'bg-white/5 text-white/40'
                  }`}
              >
                {option}
              </button>
            ))}
          </div>

          {/* Explanation */}
          {selectedAnswer !== null && (
            <div className="w-full py-4 px-6 bg-black/30 border border-white/20 rounded-lg shadow-sm text-white text-center">
              <p className="font-semibold mb-2">💡 Explanation:</p>
              <p className="text-white/80">{quiz[currentQuestion]?.explanation}</p>
            </div>
          )}

          {/* NEXT Button */}
          {selectedAnswer !== null && (
            <div className="flex justify-end">
              <button
                onClick={nextQuestion}
                className="mt-6 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 
                           text-white font-semibold rounded-lg shadow-md 
                           hover:from-green-600 hover:to-emerald-700 transition-all"
              >
                Next ➡️
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
