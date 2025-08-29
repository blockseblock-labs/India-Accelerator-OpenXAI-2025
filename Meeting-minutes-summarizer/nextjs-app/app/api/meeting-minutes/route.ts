import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Parse the JSON body from the request
    const { transcript } = await request.json();

    // Validate if transcript is provided
    if (!transcript || !transcript.trim()) {
      return NextResponse.json(
        { error: 'No transcript provided' },
        { status: 400 }
      );
    }

    // Construct the prompt for the AI
    const prompt = `
You are a professional AI assistant. Analyze the following meeting transcript and create structured, clear meeting minutes:

Format your response like this:

Meeting Summary
- Brief overview of the meeting purpose and main outcome

Key Discussion Points
- Main topics discussed
- Important ideas and insights shared

Decisions Made
- Important decisions reached
- Agreements and consensus points

Action Items
- Tasks assigned with responsible persons
- Specific deadlines and timelines

Next Steps
- Follow-up actions and plans
- Future meeting requirements

Be professional, concise, and avoid emojis or decorative characters.

Meeting Transcript:
${transcript}
`;

    // Call your AI backend API (Ollama)
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2:1b',
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API responded with status ${response.status}`);
    }

    const data = await response.json();

    // Return the AI-generated summary in JSON response
    return NextResponse.json({ summary: data.response });
  } catch (error) {
    console.error('Error generating meeting minutes:', error);
    // Return error message with 200 status to keep frontend user-friendly
    return NextResponse.json(
      {
        summary: 'Error: Could not connect to AI service. Please ensure your AI backend is running.',
      },
      { status: 200 }
    );
  }
}
