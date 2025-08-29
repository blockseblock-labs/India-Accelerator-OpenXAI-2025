import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    const systemPrompt = "You are a helpful nutrition AI. Provide healthy recipes, weekly meal timetables, and advice.";

    const ollamaRes = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        stream: false,
        options: { temperature: 0.7 },
      }),
    });

    if (!ollamaRes.ok) {
      const errorText = await ollamaRes.text();
      console.error("Ollama API error:", errorText);
      return NextResponse.json({ error: "Ollama API failed: " + errorText }, { status: ollamaRes.status });
    }

    const responseText = await ollamaRes.text();
    console.log("Raw chat response:", responseText);

    let ollamaData;
    try {
      ollamaData = JSON.parse(responseText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json({ error: "Invalid response from Ollama: " + responseText }, { status: 500 });
    }

    const response = ollamaData.message?.content;
    if (!response) {
      return NextResponse.json({ error: "No content in response" }, { status: 500 });
    }

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat route error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}