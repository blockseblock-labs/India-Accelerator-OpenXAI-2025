import { NextRequest, NextResponse } from 'next/server'

interface FeedbackRequest {
  score: number
  totalQuestions: number
  topic: string
  skillLevel: string
  correctAnswers: string[]
  incorrectAnswers: string[]
}

export async function POST(request: NextRequest) {
  let body: FeedbackRequest
  
  try {
    body = await request.json()
  } catch (error) {
    console.error('Error parsing request body:', error)
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    )
  }

  const { score, totalQuestions, topic, skillLevel, correctAnswers, incorrectAnswers } = body
  const percentage = (score / totalQuestions) * 100

  // Ollama API endpoint
  const OLLAMA_URL = 'http://localhost:11434/api/generate'
    
    const prompt = `Generate personalized feedback for a quiz taker who scored ${score}/${totalQuestions} (${percentage.toFixed(1)}%) on a ${topic} quiz at ${skillLevel} level.

The student got these questions correct: ${correctAnswers.join(', ')}
The student got these questions incorrect: ${incorrectAnswers.join(', ')}

Provide encouraging, constructive feedback that:
1. Acknowledges their strengths
2. Suggests specific areas for improvement
3. Offers study tips or resources
4. Motivates them to continue learning

Keep the feedback concise (2-3 sentences) and positive. Focus on growth mindset.

Return only the feedback text, no additional formatting.`

    try {
      const ollamaResponse = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama2',
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            top_p: 0.9,
          }
        }),
        // Add timeout to prevent hanging
        signal: AbortSignal.timeout(10000) // 10 second timeout
      })

      if (!ollamaResponse.ok) {
        throw new Error(`Ollama API error: ${ollamaResponse.status}`)
      }

      const ollamaData = await ollamaResponse.json()
      const feedback = ollamaData.response.trim()

      return NextResponse.json({ feedback })

    } catch (ollamaError) {
      console.error('Ollama connection failed:', ollamaError)
      
      // Return fallback feedback
      const fallbackFeedback = generateFallbackFeedback(score, totalQuestions, topic)
      
      return NextResponse.json({ 
        feedback: fallbackFeedback,
        note: 'Using fallback feedback - Ollama may not be running'
      })
    }
}

function generateFallbackFeedback(score: number, totalQuestions: number, topic: string): string {
  const percentage = (score / totalQuestions) * 100
  
  if (percentage >= 90) {
    return `Excellent work! You've mastered ${topic} at this level. Your strong understanding shows great dedication to learning. Consider challenging yourself with more advanced topics to continue growing your knowledge.`
  } else if (percentage >= 80) {
    return `Great job on the ${topic} quiz! You have a solid foundation and are doing well. Focus on the areas where you made mistakes to strengthen your understanding even further.`
  } else if (percentage >= 70) {
    return `Good effort on the ${topic} quiz! You're on the right track. Review the questions you missed and practice those concepts to improve your score next time.`
  } else if (percentage >= 60) {
    return `You're making progress with ${topic}! While there's room for improvement, you're building a good foundation. Take time to review the basics and practice regularly.`
  } else {
    return `Don't worry about the score on this ${topic} quiz - every attempt is a learning opportunity! Focus on understanding the fundamental concepts and don't hesitate to ask for help when needed.`
  }
}
