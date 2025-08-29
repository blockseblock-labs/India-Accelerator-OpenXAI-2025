import { NextResponse } from "next/server";
import { title } from "process";

// Api for resume generator 
export async function POST(req: Request) {
  try {
    const { name, contact, experience, skills, education, jobRole } = await req.json();
    if (!name || !contact || !skills || !jobRole) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const prompt = `Create a professional ATS-friendly resume for the following person: Name: ${name} Contact: ${contact} Title: ${title} Experience: ${experience || "Fresher"} Education: ${education || "Not specified"} Skills: ${skills.join(", ")} 
    Format:
    - Header with name & contact
    - Professional Summary
    - Skills section
    - Experience section
    - Education section`;
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3:latest",
        prompt,
        stream: false
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama API Error: ${errText}`);
    }
    const data = await response.json();
    const resume = data.response || "";
    return NextResponse.json({ resume });
  } catch (err) {
    console.error("Error generating resume:", err);
    const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
