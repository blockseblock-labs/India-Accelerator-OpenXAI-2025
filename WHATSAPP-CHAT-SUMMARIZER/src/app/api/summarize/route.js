import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function POST(request) {
  console.log('API route called')
  
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    console.log('File received:', file?.name)

    if (!file) {
      console.log('No file uploaded')
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      console.log('No Gemini API key configured')
      return NextResponse.json({ 
        error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env.local file' 
      }, { status: 500 })
    }

    // Read the chat file as text
    const chatText = await file.text()
    console.log('Chat text length:', chatText.length)
    console.log('First 200 characters:', chatText.substring(0, 200))

    if (!chatText || chatText.trim().length === 0) {
      return NextResponse.json({ 
        error: 'The uploaded file is empty or could not be read' 
      }, { status: 400 })
    }

    // Generate summary using Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    
    const prompt = `Please analyze this WhatsApp chat conversation and provide a comprehensive summary. Include:

1. **Overview**: Brief description of the conversation
2. **Key Participants**: Who were the main people involved
3. **Main Topics**: What were the primary topics discussed
4. **Important Events/Decisions**: Any significant events, plans, or decisions made
5. **Tone and Sentiment**: General mood of the conversation
6. **Timeline**: Key dates or time periods if relevant
7. **Action Items**: Any tasks, meetings, or follow-ups mentioned

Here's the WhatsApp chat data:

${chatText}

Please provide a well-structured, easy-to-read summary that captures the essence of this conversation.`

    console.log('Sending request to Gemini...')
    const result = await model.generateContent(prompt)
    const response = await result.response
    const summary = response.text()

    console.log('Summary generated successfully, length:', summary.length)

    return NextResponse.json({ summary })

  } catch (error) {
    console.error('Error processing chat:', error)
    
    // More specific error handling
    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key')) {
      return NextResponse.json({ 
        error: 'Invalid Gemini API key. Please check your API key in the .env.local file.' 
      }, { status: 500 })
    }
    
    if (error.message?.includes('SAFETY')) {
      return NextResponse.json({ 
        error: 'Content was blocked by safety filters. Please try with a different chat.' 
      }, { status: 400 })
    }

    if (error.message?.includes('QUOTA_EXCEEDED')) {
      return NextResponse.json({ 
        error: 'API quota exceeded. Please try again later.' 
      }, { status: 429 })
    }
    
    return NextResponse.json({ 
      error: `Failed to process chat: ${error.message}` 
    }, { status: 500 })
  }
}
