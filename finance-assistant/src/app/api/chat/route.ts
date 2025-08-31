import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { message } = await req.json();

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2",
        prompt: message,
      }),
    });

    const reader = response.body?.getReader();
    let botReply = "";

    if (reader) {
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          try {
            const json = JSON.parse(chunk);
            if (json.response) botReply += json.response;
          } catch {
            // ignore partial chunks
          }
        }
        done = readerDone;
      }
    }

    return NextResponse.json({ reply: botReply.trim() });
  } catch (err) {
    return NextResponse.json({ reply: "⚠️ Error connecting to Ollama." });
  }
}
