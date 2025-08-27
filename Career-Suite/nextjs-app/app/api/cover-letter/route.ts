import { NextResponse } from 'next/server';

export async function POST(req: { json: () => PromiseLike<{ resumeText: any; jobDescription: any; tone: any; }> | { resumeText: any; jobDescription: any; tone: any; }; }) {
  try {
    const { resumeText, jobDescription, tone } = await req.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing resume or job description' },
        { status: 400 }
      );
    }

        const prompt = `Generate a professional cover letter based on the following details:
        Resume Content:${resumeText}
        Job Description:${jobDescription}
        Tone: ${tone || 'Professional'}
        Guidelines:
        - Write 2-3 short, powerful paragraphs only.
        - Make it personalized and relevant to the job role.
        - Use the key strengths and achievements from the resume.
        - Keep it ATS-friendly (avoid unnecessary formatting, keep clear language).
        - Do NOT include "Dear Hiring Manager" or sign-off lines (just body content).
        - Avoid repeating the resume content; summarize strengths and fit.
`;

    // Call Ollama's local API
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:latest', // You can change this to mistral or another model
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
    const errorMessage = (err instanceof Error) ? err.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
