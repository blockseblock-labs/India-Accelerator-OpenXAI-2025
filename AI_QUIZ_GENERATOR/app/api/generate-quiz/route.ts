import { NextRequest, NextResponse } from 'next/server'

interface QuizRequest {
  topic: string
  skillLevel: string
  numberOfQuestions: number
}

interface QuizQuestion {
  question: string
  options: {
    id: string
    text: string
    isCorrect: boolean
  }[]
}

export async function POST(request: NextRequest) {
  let body: QuizRequest
  
  try {
    body = await request.json()
  } catch (error) {
    console.error('Error parsing request body:', error)
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    )
  }

  const { topic, skillLevel, numberOfQuestions } = body

  // Ollama API endpoint (make sure Ollama is running locally)
  const OLLAMA_URL = 'http://localhost:11434/api/generate'
    
    const prompt = `Generate a multiple-choice quiz with ${numberOfQuestions} questions on "${topic}" for a ${skillLevel} learner. 

Format the response as a JSON array with this exact structure:
[
  {
    "question": "Question text here?",
    "options": [
      {"id": "a", "text": "Option A text", "isCorrect": false},
      {"id": "b", "text": "Option B text", "isCorrect": false},
      {"id": "c", "text": "Option C text", "isCorrect": true},
      {"id": "d", "text": "Option D text", "isCorrect": false}
    ]
  }
]

Make sure:
- Each question has exactly 4 options (a, b, c, d)
- Only one option is correct per question
- Questions are appropriate for ${skillLevel} level
- Options are realistic and plausible
- Return only valid JSON, no additional text`

    try {
      const ollamaResponse = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama2', // or any other model you have installed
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
      const responseText = ollamaData.response

      // Try to extract JSON from the response
      let quizQuestions: QuizQuestion[]
      try {
        // Find JSON array in the response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          quizQuestions = JSON.parse(jsonMatch[0])
        } else {
          throw new Error('No valid JSON found in response')
        }
      } catch (parseError) {
        console.error('Failed to parse Ollama response:', responseText)
        
        // Fallback: generate sample questions
        quizQuestions = generateFallbackQuestions(topic, skillLevel, numberOfQuestions)
      }

      // Validate and clean the questions
      const validatedQuestions = quizQuestions
        .filter(q => q.question && q.options && q.options.length === 4)
        .slice(0, numberOfQuestions)
        .map((q, index) => ({
          ...q,
          options: q.options.map((opt, optIndex) => ({
            ...opt,
            id: String.fromCharCode(97 + optIndex), // a, b, c, d
          }))
        }))

      return NextResponse.json({
        questions: validatedQuestions,
        topic,
        skillLevel,
        totalQuestions: validatedQuestions.length
      })

    } catch (ollamaError) {
      console.error('Ollama connection failed:', ollamaError)
      
      // Return fallback questions if Ollama is not available
      const fallbackQuestions = generateFallbackQuestions(topic, skillLevel, numberOfQuestions)

      return NextResponse.json({
        questions: fallbackQuestions,
        topic,
        skillLevel,
        totalQuestions: fallbackQuestions.length,
        note: 'Using fallback questions - Ollama may not be running'
      })
    }
}

function generateFallbackQuestions(topic: string, skillLevel: string, count: number): QuizQuestion[] {
  // Topic-specific questions based on common topics
  const topicQuestions: { [key: string]: QuizQuestion[] } = {
    'javascript': [
      {
        question: 'What is JavaScript primarily used for?',
        options: [
          { id: 'a', text: 'Adding interactivity to web pages', isCorrect: true },
          { id: 'b', text: 'Styling web pages', isCorrect: false },
          { id: 'c', text: 'Creating databases', isCorrect: false },
          { id: 'd', text: 'Running servers', isCorrect: false }
        ]
      },
      {
        question: 'Which keyword is used to declare a variable in JavaScript?',
        options: [
          { id: 'a', text: 'var, let, or const', isCorrect: true },
          { id: 'b', text: 'variable', isCorrect: false },
          { id: 'c', text: 'declare', isCorrect: false },
          { id: 'd', text: 'set', isCorrect: false }
        ]
      },
      {
        question: 'What is the correct way to write a JavaScript array?',
        options: [
          { id: 'a', text: 'var colors = ["red", "green", "blue"]', isCorrect: true },
          { id: 'b', text: 'var colors = "red", "green", "blue"', isCorrect: false },
          { id: 'c', text: 'var colors = (1:"red", 2:"green", 3:"blue")', isCorrect: false },
          { id: 'd', text: 'var colors = <"red", "green", "blue">', isCorrect: false }
        ]
      }
    ],
    'python': [
      {
        question: 'What is Python primarily used for?',
        options: [
          { id: 'a', text: 'Web development, data science, and automation', isCorrect: true },
          { id: 'b', text: 'Only web development', isCorrect: false },
          { id: 'c', text: 'Only mobile apps', isCorrect: false },
          { id: 'd', text: 'Only gaming', isCorrect: false }
        ]
      },
      {
        question: 'How do you create a function in Python?',
        options: [
          { id: 'a', text: 'def function_name():', isCorrect: true },
          { id: 'b', text: 'function function_name():', isCorrect: false },
          { id: 'c', text: 'create function_name():', isCorrect: false },
          { id: 'd', text: 'func function_name():', isCorrect: false }
        ]
      },
      {
        question: 'What is the correct file extension for Python files?',
        options: [
          { id: 'a', text: '.py', isCorrect: true },
          { id: 'b', text: '.python', isCorrect: false },
          { id: 'c', text: '.pt', isCorrect: false },
          { id: 'd', text: '.pyt', isCorrect: false }
        ]
      }
    ],
    'react': [
      {
        question: 'What is React primarily used for?',
        options: [
          { id: 'a', text: 'Building user interfaces', isCorrect: true },
          { id: 'b', text: 'Database management', isCorrect: false },
          { id: 'c', text: 'Server-side programming', isCorrect: false },
          { id: 'd', text: 'Mobile app development only', isCorrect: false }
        ]
      },
      {
        question: 'What is a React component?',
        options: [
          { id: 'a', text: 'A reusable piece of UI', isCorrect: true },
          { id: 'b', text: 'A database table', isCorrect: false },
          { id: 'c', text: 'A server function', isCorrect: false },
          { id: 'd', text: 'A CSS file', isCorrect: false }
        ]
      },
      {
        question: 'How do you create a React component?',
        options: [
          { id: 'a', text: 'function MyComponent() { return <div>Hello</div> }', isCorrect: true },
          { id: 'b', text: 'component MyComponent() { return <div>Hello</div> }', isCorrect: false },
          { id: 'c', text: 'create MyComponent() { return <div>Hello</div> }', isCorrect: false },
          { id: 'd', text: 'new MyComponent() { return <div>Hello</div> }', isCorrect: false }
        ]
      }
    ]
  }

  // Get topic-specific questions or use generic ones
  const specificQuestions = topicQuestions[topic.toLowerCase()]
  const genericQuestions = [
    {
      question: `What is the main purpose of ${topic}?`,
      options: [
        { id: 'a', text: 'To solve complex problems', isCorrect: true },
        { id: 'b', text: 'To make things more difficult', isCorrect: false },
        { id: 'c', text: 'To avoid learning', isCorrect: false },
        { id: 'd', text: 'To waste time', isCorrect: false }
      ]
    },
    {
      question: `Which of the following is most important in ${topic}?`,
      options: [
        { id: 'a', text: 'Understanding the basics', isCorrect: true },
        { id: 'b', text: 'Memorizing everything', isCorrect: false },
        { id: 'c', text: 'Avoiding practice', isCorrect: false },
        { id: 'd', text: 'Taking shortcuts', isCorrect: false }
      ]
    },
    {
      question: `How would you best approach learning ${topic}?`,
      options: [
        { id: 'a', text: 'Practice regularly', isCorrect: true },
        { id: 'b', text: 'Study once and forget', isCorrect: false },
        { id: 'c', text: 'Avoid any challenges', isCorrect: false },
        { id: 'd', text: 'Rush through everything', isCorrect: false }
      ]
    }
  ]

  const questions = specificQuestions || genericQuestions
  return questions.slice(0, count)
}
