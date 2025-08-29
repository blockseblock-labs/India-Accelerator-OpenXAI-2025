import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // Parse the multipart form data
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image uploaded" }, { status: 400 });
    }

    // Convert file to buffer and then to base64
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString("base64");

    // Prompt for Llava
    const prompt = `Analyze this meal image. Estimate total calories, nutrient breakdown (carbs, protein, fat, fiber in grams), and suggest what could be added to make it more nutritious. Output in JSON: {"calories": number, "nutrients": {"carbs": number, "protein": number, "fat": number, "fiber": number}, "suggestions": "string"}`;

    const ollamaRes = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llava",
        messages: [
          {
            role: "user",
            content: prompt,
            images: [base64Image],
          },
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
    console.log("Raw response:", responseText);

    let ollamaData;
    try {
      ollamaData = JSON.parse(responseText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json({ error: "Invalid response from Ollama: " + responseText }, { status: 500 });
    }

    const content = ollamaData.message?.content;
    if (!content) {
      return NextResponse.json({ error: "No content in response" }, { status: 500 });
    }

    // Extract JSON block from content (between ```json
    const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
    if (!jsonMatch || !jsonMatch[1]) {
      console.error("No valid JSON block found in content:", content);
      return NextResponse.json({ error: "No valid JSON block in Ollama response" }, { status: 500 });
    }

    const jsonString = jsonMatch[1];
    let result;
    try {
      result = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("JSON parse error in content:", parseError, "JSON string:", jsonString);
      return NextResponse.json({ error: "Invalid JSON in Ollama response" }, { status: 500 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analyze route error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}