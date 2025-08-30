import { NextRequest, NextResponse } from 'next/server'
import { validateChatRequest, ValidationError } from '@/lib/validation'
import { responseCache } from '@/lib/cache'
import { sessionStorage, getOrCreateSession } from '@/lib/storage'
import { rateLimit } from '@/lib/rateLimit'

function isGreeting(message: string): boolean {
  const greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening']
  return greetings.some(greet => message.toLowerCase().includes(greet))
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.ip || 'unknown'
    if (!rateLimit(ip)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const data = await req.json()
    const { message, symptoms, currentStep, messages } = validateChatRequest(data)

    // Get or create user session
    const sessionId = req.cookies.get('sessionId')?.value
    const userAgent = req.headers.get('user-agent') || undefined
    const session = getOrCreateSession(sessionId, ip, userAgent)

    // Update session with new symptoms and messages
    if (symptoms && symptoms.length > 0) {
      symptoms.forEach(symptom => {
        sessionStorage.addSymptom(session.id, symptom)
      })
    }

    if (messages && messages.length > 0) {
      messages.forEach(msg => {
        sessionStorage.addMessage(session.id, {
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp),
          type: msg.type
        })
      })
    }

    let systemPrompt = ''
    let model = process.env.DEFAULT_MODEL || 'llama3'

    // Check cache first
    const cachedResponse = responseCache.get(message, model)
    if (cachedResponse) {
      console.log('Cache hit for:', message.substring(0, 50) + '...')
      return new Response(cachedResponse, {
        headers: {
          'Content-Type': 'text/plain',
          'X-Cache': 'HIT',
          'Cache-Control': 'public, max-age=300', // 5 minutes
          'Set-Cookie': `sessionId=${session.id}; Path=/; HttpOnly; SameSite=Lax`
        }
      })
    }

    if (isGreeting(message)) {
      systemPrompt = `You are a friendly and professional AI chatbot. Engage in general conversation, respond to greetings, and be helpful.`
      model = process.env.CONVERSATION_MODEL || 'vicuna'  // Use a conversational model for greetings/general chat
    } else {
      systemPrompt = `You are a medical symptom checker AI. Your role is to:
1. Help users understand their symptoms
2. Ask clarifying questions when needed
3. Provide general guidance and potential causes
4. Recommend when to seek medical attention
5. NEVER provide a diagnosis
6. Always recommend consulting a healthcare professional

Important guidelines:
- Be empathetic and supportive
- Ask about symptom severity, duration, and associated symptoms
- Provide clear, actionable advice
- Include appropriate warnings about seeking medical attention
- Use simple, clear language
- Structure responses with bullet points for clarity

Current symptoms: ${JSON.stringify(symptoms)}
User message: ${message}`
    }

    console.log('Making request to Ollama with model:', model)
    const response = await fetch(`${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        prompt: systemPrompt + "\n\nUser: " + message + "\n\nAssistant:",
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Ollama API error:', response.status, errorText)
      throw new Error(`Failed to get response from Ollama: ${response.status} ${errorText}`)
    }

    if (!response.body) {
      throw new Error('No response body from Ollama')
    }

    // For streaming responses, we need to collect the response and cache it
    const decoder = new TextDecoder()
    let fullResponse = ''
    let isStreamComplete = false

    // Create a custom ReadableStream to handle the streaming response
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body!.getReader()
          
          while (true) {
            const { done, value } = await reader.read()
            
            if (done) {
              console.log('Stream completed, full response length:', fullResponse.length)
              // Cache the complete response when streaming is done
              if (fullResponse.trim()) {
                console.log('Caching response for message:', message.substring(0, 50) + '...')
                responseCache.set(message, model, fullResponse)
              }
              controller.close()
              isStreamComplete = true
              break
            }

            const chunkText = decoder.decode(value, { stream: true })
            fullResponse += chunkText
            
            // Enqueue the chunk to continue streaming
            controller.enqueue(value)
          }
        } catch (error) {
          console.error('Error reading stream:', error)
          controller.error(error)
        }
      }
    })

    // Return the streaming response
    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain',
        'X-Cache': 'MISS',
        'Cache-Control': 'no-cache',
        'Set-Cookie': `sessionId=${session.id}; Path=/; HttpOnly; SameSite=Lax`
      },
    })

  } catch (error) {
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('Symptom checker API error:', error)
    return NextResponse.json(
      { error: 'Failed to process symptom check request' },
      { status: 500 }
    )
  }
}

// Health check endpoint
export async function GET(req: NextRequest) {
  // Check if export is requested
  const url = new URL(req.url)
  const exportData = url.searchParams.get('export')
  const sessionId = req.cookies.get('sessionId')?.value

  if (exportData && sessionId) {
    const sessionData = sessionStorage.exportSessionData(sessionId)
    if (!sessionData) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    return new Response(sessionData, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="symptom-report.json"'
      }
    })
  }

  return NextResponse.json({ 
    status: 'healthy',
    service: 'symptom-checker',
    timestamp: new Date().toISOString(),
    sessions: sessionStorage.size()
  })
}
