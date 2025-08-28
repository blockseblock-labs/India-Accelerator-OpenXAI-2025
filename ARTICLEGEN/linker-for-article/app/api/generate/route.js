// app/api/generate/route.js
import { NextResponse } from "next/server";
import { spawn } from "child_process";

export async function POST(req) {
  try {
    const { topic } = await req.json();

    return new Promise((resolve, reject) => {
      let result = "";

      // ✅ Use mistral (smaller + faster)
      const ollama = spawn("ollama", ["run", "mistral"], {
        stdio: ["pipe", "pipe", "pipe"],
      });

      // ✅ Send shorter prompt for speed
      ollama.stdin.write(
        `Write a short article (max 200 words) about: ${topic}\n`
      );
      ollama.stdin.end();

      ollama.stdout.on("data", (data) => {
        result += data.toString();
      });

      ollama.stderr.on("data", (data) => {
        console.error("Ollama error:", data.toString());
      });

      ollama.on("close", () => {
        resolve(NextResponse.json({ article: result.trim() }));
      });
    });
  } catch (error) {
    console.error("Error generating article:", error);
    return NextResponse.json(
      { error: "Failed to generate article" },
      { status: 500 }
    );
  }
}


