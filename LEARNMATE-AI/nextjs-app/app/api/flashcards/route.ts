import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { notes, count = 6, title = "Flashcard Set" } = await req.json()

    if (!notes) {
      return NextResponse.json(
        { error: 'Notes are required' },
        { status: 400 }
      )
    }

    // Build prompt with user count + title
    const prompt = `Create ${count} flashcards from the following notes. 
Generate them in JSON format with this structure:
{
  "title": "${title}",
  "generatedAt": "ISO timestamp",
  "flashcards": [
    {
      "front": "Question or term",
      "back": "Answer or definition"
    }
  ]
}

- Keep questions clear and concise. 
- Avoid duplicates.
- Answers should be short (max 2–3 sentences).
- Focus on key definitions, facts, and concepts.

Notes: ${notes}`

    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3:latest',
        prompt: prompt,
        stream: false,
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.statusText}`)
    }

    const data = await response.json()
    let flashcardsData

    try {
      // Extract JSON from response
      const flashcardsMatch = data.response.match(/\{[\s\S]*\}/)
      if (flashcardsMatch) {
        flashcardsData = JSON.parse(flashcardsMatch[0])
      }
    } catch (parseError) {
      console.warn('JSON parse error, using fallback:', parseError)
    }

    // ✅ Final structured response
    return NextResponse.json(
      flashcardsData || {
        title,
        generatedAt: new Date().toISOString(),
        flashcards: [
          {
            front: "Generated from your notes",
            back: data.response || 'No response from model',
          },
        ],
      }
    )
  } catch (error) {
    console.error('Flashcards API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate flashcards', details: String(error) },
      { status: 500 }
    )
  }
}
