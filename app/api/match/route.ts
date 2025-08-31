import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { topic } = await req.json()

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      )
    }

    const prompt = `You are a helpful AI that generates study exercises.

Create 5–8 "Match the Following" pairs from the given topic.

⚠️ Rules:
- Output ONLY valid JSON.
- No explanations, no markdown, no extra text.
- Structure must be exactly:

{
  "pairs": [
    { "left": "Term 1", "right": "Definition 1" },
    { "left": "Term 2", "right": "Definition 2" }
  ]
}

Topic: ${topic}`

    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemma3:1b',
        prompt,
        stream: false,
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status}`)
    }

    const data = await response.json()
    const raw = data.response?.trim() || ''

    console.log('Ollama raw output:', raw)

    // Remove markdown fences if present
    const cleaned = raw.replace(/```json|```/g, '').trim()

    // Try to parse full JSON directly
    try {
      const parsed = JSON.parse(cleaned)
      if (parsed?.pairs && Array.isArray(parsed.pairs)) {
        return NextResponse.json(parsed)
      }
    } catch (err) {
      console.error('Direct JSON parse failed:', err)
    }

    // Try to extract JSON block from inside text
    try {
      const match = cleaned.match(/\{[\s\S]*\}/)
      if (match) {
        const parsed = JSON.parse(match[0])
        if (parsed?.pairs && Array.isArray(parsed.pairs)) {
          return NextResponse.json(parsed)
        }
      }
    } catch (err) {
      console.error('Extracted JSON parse failed:', err)
    }

    // ❌ If nothing worked → return error instead of mock data
    return NextResponse.json(
      { error: 'AI response was not valid JSON. Please retry.' },
      { status: 500 }
    )
  } catch (error) {
    console.error('Match API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate match pairs' },
      { status: 500 }
    )
  }
}
