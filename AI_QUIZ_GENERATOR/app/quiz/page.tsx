'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SimpleNavbar from '../../components/SimpleNavbar'
import QuizCard from '../../components/QuizCard'
import ProgressBar from '../../components/ProgressBar'

interface QuizQuestion {
  question: string
  options: {
    id: string
    text: string
    isCorrect: boolean
  }[]
}

interface QuizData {
  questions: QuizQuestion[]
  topic: string
  skillLevel: string
  totalQuestions: number
}

export default function QuizPage() {
  const router = useRouter()
  const [quizData, setQuizData] = useState<QuizData | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<{ questionIndex: number; selected: string; correct: string; isCorrect: boolean }[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Load quiz data from sessionStorage
    const storedQuizData = sessionStorage.getItem('quizData')
    if (!storedQuizData) {
      router.push('/quiz-setup')
      return
    }

    try {
      const data = JSON.parse(storedQuizData)
      setQuizData(data)
    } catch (error) {
      console.error('Error parsing quiz data:', error)
      router.push('/quiz-setup')
    }
  }, [router])

  const handleOptionSelect = (optionId: string) => {
    if (showAnswer) return // Prevent changing answer after submission
    
    setSelectedOption(optionId)
  }

  const handleNextQuestion = () => {
    if (!quizData) return

    const currentQuestion = quizData.questions[currentQuestionIndex]
    const correctAnswer = currentQuestion.options.find(opt => opt.isCorrect)?.id || ''
    const isCorrect = selectedOption === correctAnswer

    // Update score
    if (isCorrect) {
      setScore(prev => prev + 1)
    }

    // Store answer
    setAnswers(prev => [...prev, {
      questionIndex: currentQuestionIndex,
      selected: selectedOption || '',
      correct: correctAnswer,
      isCorrect
    }])

    // Move to next question or finish quiz
    if (currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
      setSelectedOption(null)
      setShowAnswer(false)
    } else {
      // Quiz completed
      finishQuiz()
    }
  }

  const finishQuiz = async () => {
    if (!quizData) return

    setIsLoading(true)

    try {
      // Generate feedback
      const correctAnswers = answers.filter(a => a.isCorrect).map(a => `Question ${a.questionIndex + 1}`)
      const incorrectAnswers = answers.filter(a => !a.isCorrect).map(a => `Question ${a.questionIndex + 1}`)

      const feedbackResponse = await fetch('/api/generate-feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          score,
          totalQuestions: quizData.totalQuestions,
          topic: quizData.topic,
          skillLevel: quizData.skillLevel,
          correctAnswers,
          incorrectAnswers
        }),
      })

      const feedbackData = await feedbackResponse.json()

      // Store results for results page
      sessionStorage.setItem('quizResults', JSON.stringify({
        score,
        totalQuestions: quizData.totalQuestions,
        feedback: feedbackData.feedback,
        answers,
        topic: quizData.topic,
        skillLevel: quizData.skillLevel
      }))

      router.push('/results')
    } catch (error) {
      console.error('Error generating feedback:', error)
      // Still redirect to results with fallback feedback
      sessionStorage.setItem('quizResults', JSON.stringify({
        score,
        totalQuestions: quizData.totalQuestions,
        feedback: 'Great job completing the quiz! Keep practicing to improve your skills.',
        answers,
        topic: quizData.topic,
        skillLevel: quizData.skillLevel
      }))
      router.push('/results')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitAnswer = () => {
    if (!selectedOption) return
    setShowAnswer(true)
  }

  if (!quizData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-xl text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-md"></div>
          <p>Loading quiz...</p>
        </div>
      </div>
    )
  }

  const currentQuestion = quizData.questions[currentQuestionIndex]
  const correctAnswer = currentQuestion.options.find(opt => opt.isCorrect)?.id || ''
  const isLastQuestion = currentQuestionIndex === quizData.questions.length - 1

  return (
    <div className="min-h-screen relative">
      {/* Floating blobs */}
      <div className="floating-blob"></div>
      <div className="floating-blob"></div>
      <div className="floating-blob"></div>
      
      <SimpleNavbar title="Quiz" />
      
      <main className="pt-32 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="glass-card p-md mb-lg">
            <div className="flex justify-between items-center mb-md">
              <div>
                <h1 className="text-2xl font-bold">{quizData.topic}</h1>
                <p className="text-text-secondary">{quizData.skillLevel} Level</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{score}</div>
                <div className="text-sm text-text-secondary">Score</div>
              </div>
            </div>
            
            <ProgressBar 
              current={currentQuestionIndex + 1} 
              total={quizData.totalQuestions} 
            />
            
            <div className="text-center text-sm text-text-secondary">
              Question {currentQuestionIndex + 1} of {quizData.totalQuestions}
            </div>
          </div>

          {/* Quiz Card */}
          <QuizCard
            question={currentQuestion.question}
            options={currentQuestion.options}
            selectedOption={selectedOption}
            onOptionSelect={handleOptionSelect}
            showAnswer={showAnswer}
            correctAnswer={correctAnswer}
            className="mb-lg"
          />

          {/* Action Buttons */}
          <div className="flex gap-md justify-center">
            {!showAnswer ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption}
                className="btn btn-primary"
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                disabled={isLoading}
                className="btn btn-secondary"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
                  </>
                )}
              </button>
            )}
          </div>

          {/* Answer Feedback */}
          {showAnswer && (
            <div className="mt-lg text-center">
              {selectedOption === correctAnswer ? (
                <div className="text-success font-semibold">
                  <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20" className="inline mr-2">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Correct! Well done!
                </div>
              ) : (
                <div className="text-error font-semibold">
                  <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20" className="inline mr-2">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Incorrect. The correct answer was highlighted.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
