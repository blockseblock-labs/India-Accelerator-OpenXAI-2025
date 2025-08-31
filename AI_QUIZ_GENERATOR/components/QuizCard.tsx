'use client'

interface QuizOption {
  id: string
  text: string
  isCorrect?: boolean
}

interface QuizCardProps {
  question: string
  options: QuizOption[]
  selectedOption?: string
  onOptionSelect: (optionId: string) => void
  showAnswer?: boolean
  correctAnswer?: string
  className?: string
}

export default function QuizCard({ 
  question, 
  options, 
  selectedOption, 
  onOptionSelect, 
  showAnswer = false,
  correctAnswer,
  className = '' 
}: QuizCardProps) {
  return (
    <div className={`glass-card p-lg ${className}`}>
      <h2 className="text-xl font-semibold mb-lg text-center">{question}</h2>
      
      <div className="space-y-sm">
        {options.map((option) => {
          let optionClass = 'quiz-option'
          
          if (showAnswer) {
            if (option.id === correctAnswer) {
              optionClass += ' correct'
            } else if (option.id === selectedOption && option.id !== correctAnswer) {
              optionClass += ' incorrect'
            }
          } else if (option.id === selectedOption) {
            optionClass += ' selected'
          }
          
          return (
            <button
              key={option.id}
              className={optionClass}
              onClick={() => onOptionSelect(option.id)}
              disabled={showAnswer}
            >
              {option.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}
