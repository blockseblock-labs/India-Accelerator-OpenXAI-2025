// app/api/chat/route.ts
export const runtime = "nodejs"; 
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_here";

export async function POST(req: Request) {
  try {
    // 🔹 Check for Authorization header
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { reply: "Unauthorized: Missing token" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    let userId: string;

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
      userId = decoded.id;
    } catch (err) {
      return NextResponse.json(
        { reply: "Unauthorized: Invalid token" },
        { status: 401 }
      );
    }

    // 🔹 Parse request body
    const { message, targetLang } = await req.json();

    let reply: string | null = null;

    try {
      // 🔹 Call local Ollama model
      const response = await fetch("http://localhost:11434/v1/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3:latest",
          prompt: `
You are a friendly multilingual assistant.
Reply ONLY in ${targetLang}.
Do NOT write anything in English.
Do NOT include reasoning or internal thoughts.
Respond fully, in complete sentences, naturally.
User: ${message}
Assistant:
          `.trim(),
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Ollama API error:", errText);
        return NextResponse.json(
          { reply: "Ollama model failed. Please try again later." },
          { status: 500 }
        );
      }

      const data = await response.json();
      console.log("Ollama response:", data);

      // 🔹 Read text from multiple possible fields
      reply =
        data?.completion?.trim() ||
        data?.choices?.[0]?.text?.trim() ||
        data?.choices?.[0]?.message?.content?.trim() ||
        null;
    } catch (err) {
      console.error("Fetch failed for Ollama:", err);
      return NextResponse.json(
        { reply: "Error contacting local Ollama model." },
        { status: 500 }
      );
    }

    if (!reply) {
      return NextResponse.json(
        { reply: "Sorry, the model did not return a reply." },
        { status: 500 }
      );
    }

    // 🔹 Optionally: save chat to DB with userId here

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Unexpected error in /api/chat:", err);
    return NextResponse.json(
      { reply: "Sorry, something went wrong." },
      { status: 500 }
    );
  }
}
