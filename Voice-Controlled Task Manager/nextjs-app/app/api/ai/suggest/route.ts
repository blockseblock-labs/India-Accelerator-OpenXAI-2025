import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { task } = await request.json();
    
    if (!task || typeof task !== 'string') {
      console.error('Invalid task input:', task);
      return NextResponse.json(
        { error: 'Task is required and must be a string' },
        { status: 400 }
      );
    }

    console.log('Sending request to Ollama with task:', task);
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt: `Improve this task to be very concise (max 10 words) and specific: "${task}"`,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 50
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ollama API error:', response.status, errorText);
      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('Ollama response:', result);
    
    if (!result.response) {
      throw new Error('No response from AI model');
    }

    return NextResponse.json({ 
      suggestion: result.response.trim() 
    });
    
  } catch (error) {
    console.error('AI suggestion error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process suggestion',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
