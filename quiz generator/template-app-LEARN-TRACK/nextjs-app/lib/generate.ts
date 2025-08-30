import { z } from 'zod';
import { AIQuestion, Difficulty } from './types';
import { uid } from './adaptive';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';

const QuestionSchema = z.object({
  text: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
  explanation: z.string().min(1),
  difficulty: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).optional()
});

export async function generateQuestion(topic: string, level: Difficulty): Promise<AIQuestion> {
  const system = `You are an expert tutor and exam setter.
Generate a single MCQ for the given TOPIC and DIFFICULTY.
Return JSON {text, options[4], correctIndex, explanation, difficulty(1..5), tags}.`;

  const user = `TOPIC: ${topic}\nDIFFICULTY: ${level}`;

  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: `${system}\n\n${user}`,
      format: 'json',
      stream: false,
      options: { temperature: 0.4, top_p: 0.9 }
    })
  });

  if (!res.ok) throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const parsed = QuestionSchema.safeParse(JSON.parse(data.response));
  if (!parsed.success) throw new Error('Model returned invalid JSON: ' + parsed.error.message);

  const q = parsed.data;
  const difficulty = (Math.max(1, Math.min(5, Math.round(q.difficulty ?? level))) as Difficulty);

  return { id: uid(), topic, text: q.text.trim(), options: q.options.map(s => s.trim()), correctIndex: q.correctIndex, explanation: q.explanation.trim(), difficulty, tags: q.tags };
}