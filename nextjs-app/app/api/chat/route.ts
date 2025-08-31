import { NextRequest, NextResponse } from 'next/server'

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callOllama(prompt: string): Promise<string> {
  try {
    await sleep(500);
    
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama2',
        prompt: prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    return data.response?.trim() || '';
  } catch (error) {
    console.error('Ollama call failed:', error);
    throw error;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { message, context = 'general' } = await req.json();
    
    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    let prompt = '';
    
    if (context === 'wellness') {
      prompt = `You are a compassionate AI wellness assistant. Provide supportive, encouraging responses about mental health and wellbeing. Keep responses warm and under 150 words.

User: ${message}

Response:`;
    } else {
      prompt = `You are a helpful AI assistant. Provide a clear, informative response.

User: ${message}

Response:`;
    }

    const response = await callOllama(prompt);

    return NextResponse.json({
      message: response || 'I\'m here to help with any questions you have.',
      context: context
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process message',
        message: 'I\'m having trouble responding right now. Please try again.'
      },
      { status: 500 }
    );
  }
}