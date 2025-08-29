import { NextResponse } from "next/server";

{/* API for skill route Analyzer */}
export async function POST(req: Request) {
  try {
    const { targetRole } = await req.json();
    if (!targetRole) {
      return NextResponse.json({ error: "Target role is required" }, { status: 400 });
    }
    const ollamaResponse = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3:latest",
        prompt: `You are an expert career advisor. Based on the role provided, create a professional roadmap document in plain text.Include:
          1. Title: "Skill Roadmap for ${targetRole}"
          2. Section 1: "Essential Skills" – List 6-8 skills as bullet points.
          3. Section 2: "Learning Flow" – Provide 4-6 steps guiding how to learn these skills (each step should be 2-3 lines, practical and actionable).
          DO NOT include JSON or code formatting. Just text.
          Role: ${targetRole}`,
        stream: false,
      }),
    });
    const raw = await ollamaResponse.json();
    const textResponse = raw.response.trim();
    return NextResponse.json({ content: textResponse });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
