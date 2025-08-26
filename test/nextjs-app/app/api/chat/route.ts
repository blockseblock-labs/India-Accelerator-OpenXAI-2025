import { NextRequest, NextResponse } from "next/server";
import ollama from "ollama";
import fs from "fs";
import path from "path";

// Read model from ollama-model.txt
const modelPath = path.join(process.cwd(), "ollama-model.txt");
const model = fs.existsSync(modelPath)
  ? fs.readFileSync(modelPath, "utf8").trim()
  : "llama3";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Call Ollama API
    const response = await ollama.chat({
      model,
      messages: [{ role: "user", content: data.message }],
    });

    return NextResponse.json({ message: response.message.content });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? JSON.stringify(error) },
      { status: 500 }
    );
  }
}
