import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { message } = await req.json();

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3", // 👈 Ollama model name
        prompt: message,
      }),
    });

    const reader = response.body?.getReader();
    let fullText = "";

    if (reader) {
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        try {
          const json = JSON.parse(chunk);
          if (json.response) {
            fullText += json.response;
          }
        } catch {
          // ignore incomplete chunks
        }
      }
    }

    return NextResponse.json({ reply: fullText || "⚠️ No response from LLaMA-3" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ reply: "⚠️ Error connecting to Ollama." });
  }
}
