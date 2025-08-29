import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { resumeText, jobDescription, tone } = await req.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing resume or job description' },
        { status: 400 }
      );
    }

    const prompt = `Generate a professional cover letter with the following details: Resume: ${resumeText} Job Description: ${jobDescription} Tone: ${tone || 'Professional'}
    Guidelines:
    - Write 3-4 concise paragraphs
    - Make it personalized and engaging
    - Ensure it is ATS-friendly`;

    // Call Ollama's local API
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:latest',
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama API Error: ${errText}`);
    }

    const data = await response.json();
    const coverLetter = data.response || '';

    return NextResponse.json({ coverLetter });
    } catch (err) {
    console.error('Error generating cover letter:', err);
    const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
