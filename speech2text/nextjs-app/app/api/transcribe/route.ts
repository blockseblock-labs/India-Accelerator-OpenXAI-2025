import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

console.log("API Key exists?", !!process.env.OPENAI_API_KEY)

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY});


export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audioFile = formData.get('audio') as File

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
    }

    const arrayBuffer = await audioFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Call OpenAI STT model
    const transcription = await client.audio.transcriptions.create({
      file: new Blob([buffer]), // use the buffer as a Blob
      model: "gpt-4o-mini-transcribe", // or "whisper-1"
      response_format: "json",
    })

    // Optional: Send transcript to Ollama for analysis
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:8b',
        prompt: `Please analyze this transcription and provide insights: "${transcription.text}"`,
        stream: false,
      }),
    })

    const data = await response.json()

    return NextResponse.json({
      transcription: transcription.text,
      analysis: data.response || 'No analysis available',
    })
  } catch (error) {
    console.error('Transcribe API error:', error)
    return NextResponse.json(
      { error: 'Failed to process audio transcription' },
      { status: 500 }
    )
  }
}
