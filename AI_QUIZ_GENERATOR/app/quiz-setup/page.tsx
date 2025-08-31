'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Play, BookOpen, Target, Clock, Sparkles } from 'lucide-react'
import SimpleNavbar from '../../components/SimpleNavbar'

interface QuizSetup {
  topic: string
  skillLevel: string
  numberOfQuestions: number
}

export default function QuizSetupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<QuizSetup>({
    topic: '',
    skillLevel: 'Beginner',
    numberOfQuestions: 5
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate quiz')
      }

      const quizData = await response.json()
      
      // Store quiz data in sessionStorage for the quiz page
      sessionStorage.setItem('quizData', JSON.stringify(quizData))
      sessionStorage.setItem('quizSetup', JSON.stringify(formData))
      
      router.push('/quiz')
    } catch (error) {
      console.error('Error generating quiz:', error)
      alert('Failed to generate quiz. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof QuizSetup, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const skillLevels = [
    { value: 'Beginner', label: 'Beginner', icon: <BookOpen className="w-4 h-4" />, color: 'text-green-500' },
    { value: 'Intermediate', label: 'Intermediate', icon: <Target className="w-4 h-4" />, color: 'text-yellow-500' },
    { value: 'Advanced', label: 'Advanced', icon: <Sparkles className="w-4 h-4" />, color: 'text-purple-500' }
  ]

  const questionCounts = [
    { value: 3, label: 'Quick Quiz (3 questions)', time: '~2 min' },
    { value: 5, label: 'Standard Quiz (5 questions)', time: '~3 min' },
    { value: 10, label: 'Extended Quiz (10 questions)', time: '~6 min' },
    { value: 15, label: 'Comprehensive Quiz (15 questions)', time: '~9 min' },
    { value: 20, label: 'Full Assessment (20 questions)', time: '~12 min' }
  ]

  return (
    <div className="min-h-screen relative">
      {/* Static Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-72 h-72 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-r from-accent/20 to-primary/20 rounded-full blur-3xl"></div>
      </div>
      
      <SimpleNavbar 
        showBackButton={true} 
        onBackClick={() => router.push('/')}
        title="Quiz Setup"
      />
      
      <main className="pt-32 px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            className="glass-card p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-8">
              <motion.h1 
                className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Quiz Setup
              </motion.h1>
              <motion.p 
                className="text-text-secondary text-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Customize your personalized quiz experience
              </motion.p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Topic Input */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <label htmlFor="topic" className="form-label text-lg font-semibold mb-3 block">
                  What topic would you like to quiz on?
                </label>
                <input
                  type="text"
                  id="topic"
                  className="form-control form-control-lg"
                  placeholder="e.g., JavaScript, History, Science, Math, Programming..."
                  value={formData.topic}
                  onChange={(e) => handleInputChange('topic', e.target.value)}
                  required
                />
              </motion.div>

              {/* Skill Level */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <label className="form-label text-lg font-semibold mb-3 block">
                  What's your skill level?
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {skillLevels.map((level) => (
                    <button
                      key={level.value}
                      type="button"
                      onClick={() => handleInputChange('skillLevel', level.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                        formData.skillLevel === level.value
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-200 dark:border-gray-600 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={level.color}>{level.icon}</div>
                        <span className="font-semibold">{level.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Question Count */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <label className="form-label text-lg font-semibold mb-3 block">
                  How many questions would you like?
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {questionCounts.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleInputChange('numberOfQuestions', option.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                        formData.numberOfQuestions === option.value
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-200 dark:border-gray-600 hover:border-primary/50'
                      }`}
                    >
                      <div className="font-semibold mb-1">{option.label}</div>
                      <div className="flex items-center gap-2 text-sm text-text-secondary">
                        <Clock className="w-4 h-4" />
                        {option.time}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div 
                className="flex gap-4 pt-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                                 <button
                   type="button"
                   onClick={() => router.push('/')}
                   className="btn btn-outline flex-1 py-3"
                 >
                   <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                     <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                   </svg>
                   Back
                 </button>
                
                <button
                  type="submit"
                  disabled={isLoading || !formData.topic.trim()}
                  className="btn btn-primary flex-1 py-3"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Generating Quiz...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Start Quiz
                    </>
                  )}
                </button>
              </motion.div>
            </form>

            {/* Preview Card */}
            {formData.topic && (
              <motion.div 
                className="mt-8 p-6 glass-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <h3 className="font-semibold mb-4 text-lg">Quiz Preview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span><strong>Topic:</strong> {formData.topic}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-secondary" />
                    <span><strong>Level:</strong> {formData.skillLevel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent" />
                    <span><strong>Questions:</strong> {formData.numberOfQuestions}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
