// app/api/generate-quiz/route.ts
import { NextResponse } from "next/server";

interface Quiz {
  topic: string;
  questions: Question[];
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  difficulty: string;
  explanation: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    const difficulty = body.difficulty ?? "medium";
    const count = body.count ?? 5;

    // Stronger prompt for Ollama
    const ollamaPrompt = `
Generate a quiz in strict JSON format.

Rules:
- Return ONLY valid JSON (no markdown, no text outside JSON).
- Shape:
{
  "topic": "string",
  "questions": [
    {
      "id": "1",
      "question": "string",
      "options": ["string", "string", "string"],
      "correctIndex": 0,
      "difficulty": "easy|medium|hard",
      "explanation": "string"
    }
  ]
}
- "options" must have 3–4 distinct strings.
- "correctIndex" must point to the correct option.
- "difficulty" must equal "${difficulty}".
- Exactly ${count} questions.
Topic: ${body.prompt}
`;

    // Call Ollama
    const ollamaResp = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // CHANGED: Updated the model name to a valid Gemma model
        model: "gemma3:1b", 
        prompt: ollamaPrompt,
        stream: false,
      }),
    });

    if (!ollamaResp.ok) {
      return NextResponse.json(
        { error: "Ollama error", status: ollamaResp.status },
        { status: 500 }
      );
    }

    const raw = await ollamaResp.json();

    // Try to extract JSON
    let parsed: any = null;
    try {
      // FIXED: Add this line to clean the raw response string
      const cleanedResponse = raw.response.replace(/```json\n?|```/g, "").trim();
      
      parsed = JSON.parse(cleanedResponse); // Parse the cleaned string
    } catch {
      return NextResponse.json(
        { error: "Failed to parse quiz JSON", raw: raw.response },
        { status: 500 }
      );
    }

    // --- Normalization functions ---

    function normalizeQuestion(rawQ: any, i: number): Question {
      const options: string[] = Array.isArray(rawQ?.options)
        ? rawQ.options.map((o: any) => String(o ?? "").trim())
        : [];

      const deduped = [...new Set(options)].filter(Boolean);
      let correctIndex: number =
        typeof rawQ?.correctIndex === "number" ? rawQ.correctIndex : -1;

      // Repair index if invalid
      if (
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= deduped.length
      ) {
        correctIndex = 0;
      }
      if (rawQ?.explanation) {
        const exp = String(rawQ.explanation).toLowerCase();
        const foundIndex = deduped.findIndex((opt) =>
          exp.includes(opt.toLowerCase())
        );
        if (foundIndex !== -1) {
          correctIndex = foundIndex;
        }
      }

      return {
        id: String(rawQ?.id ?? i + 1),
        question: String(rawQ?.question ?? `Question ${i + 1}`),
        options: deduped.length > 0 ? deduped : ["Option A", "Option B", "Option C"],
        correctIndex,
        difficulty: String(rawQ?.difficulty ?? difficulty),
        explanation: String(rawQ?.explanation ?? ""),
      };
    }

    function normalizeQuizShape(raw: any, fallbackTopic: string): Quiz | null {
      if (!raw) return null;

      if (Array.isArray(raw)) {
        return {
          topic: fallbackTopic ?? "Untitled Quiz",
          questions: raw.map((q: any, i: number) => normalizeQuestion(q, i)),
        };
      }

      if (typeof raw === "object" && Array.isArray(raw.questions)) {
        return {
          topic:
            typeof raw.topic === "string" ? raw.topic : fallbackTopic ?? "Untitled Quiz",
          questions: raw.questions.map((q: any, i: number) =>
            normalizeQuestion(q, i)
          ),
        };
      }

      return null;
    }

    const quiz = normalizeQuizShape(parsed, body.prompt);
    if (!quiz) {
      return NextResponse.json(
        { error: "Invalid quiz structure" },
        { status: 500 }
      );
    }

    // --- Final strict validation before sending ---
    const validated: Quiz = {
      topic: String(quiz.topic ?? body.prompt),
      questions: quiz.questions.map((q, i) => ({
        id: String(q.id ?? i + 1),
        question: String(q.question ?? `Question ${i + 1}`),
        options: Array.isArray(q.options)
          ? q.options.map((o) => String(o))
          : ["Option A", "Option B", "Option C"],
        correctIndex:
          Number.isInteger(q.correctIndex) &&
          q.correctIndex >= 0 &&
          q.correctIndex < q.options.length
            ? q.correctIndex
            : 0,
        difficulty: q.difficulty ?? difficulty,
        explanation: String(q.explanation ?? ""),
      })),
    };

    return NextResponse.json(validated);
  } catch (err: any) {
    return NextResponse.json(
      { error: "Server error", details: err.message },
      { status: 500 }
    );
  }
}