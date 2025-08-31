import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { entryId, content } = await req.json();

  if (!entryId || !content) {
    return NextResponse.json({ error: 'entryId and content are required' }, { status: 400 });
  }

  try {
    // 1. Get AI analysis from Ollama
    const prompt = `
      Analyze the sentiment and emotional content of the following journal entry. 
      Your response MUST be a single, valid JSON object and nothing else.
      The JSON object should have the following structure: 
      { 
        "sentiment_score": <a number between -1 (very negative) and 1 (very positive)>,
        "primary_emotion": "<one of: joy, sadness, anger, fear, surprise, disgust, neutral>",
        "key_topics": ["<list of 1-3 key topics or themes as strings>"],
        "highlighted_words": ["<list of words or phrases from the entry that most influenced the analysis>"]
      }

      Journal Entry:
      """${content}"""
    `;
    `;

    const ollamaResponse = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt: prompt,
        stream: false,
        format: 'json',
      }),
    });

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama API request failed with status ${ollamaResponse.status}`);
    }

    const ollamaData = await ollamaResponse.json();
    const analysis = JSON.parse(ollamaData.response);

    // 2. Save the analysis to the database
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get: (name) => cookieStore.get(name)?.value, set: (name, value, options) => cookieStore.set(name, value, options), remove: (name, options) => cookieStore.delete(name, options) } }
    );

    const { error: dbError } = await supabase
      .from('journal_entries')
      .update({ metadata: analysis })
      .eq('id', entryId);

    if (dbError) {
      throw new Error(`Failed to save analysis to database: ${dbError.message}`);
    }

    // 3. Return the analysis to the client
    return NextResponse.json({ analysis });

  } catch (error) {
    console.error('Mood Checker API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze mood' },
      { status: 500 }
    );
  }
}