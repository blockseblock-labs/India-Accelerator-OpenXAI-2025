// app/api/code-translate/route.ts
import { NextRequest, NextResponse } from 'next/server'
export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const { code, targetLang } = await req.json()
    if (!code || !code.trim() || !targetLang) {
      return NextResponse.json({ error: 'Code and target language are required' }, { status: 400 })
    }

    const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://127.0.0.1:11434'
    const prompt = `Translate the following code into ${targetLang}. 
Keep functionality the same, use idiomatic ${targetLang}, and only return the translated code.

Original Code:
${code}`

    const response = await fetch(${OLLAMA_URL}/api/generate, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'llama3:latest', prompt, stream: false }),
    })

    if (!response.ok) {
      const text = await response.text()
      return NextResponse.json({ error: Ollama error: ${text} }, { status: 502 })
    }

    const data = await response.json()
    const raw = (data?.response ?? '').toString().trim()

    return NextResponse.json({ translation: raw.length ? raw : 'No translation returned' })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message ?? 'Failed to translate code' },
      { status: 500 }
    )
  }
}