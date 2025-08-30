import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file: File | null = formData.get("image") as unknown as File;

    if (!file) {
      return NextResponse.json({ error: "❌ No image provided" }, { status: 400 });
    }

    // Convert file → base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString("base64");

    // Call OpenAI vision model
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a skilled web developer. Generate ONLY valid HTML code.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Generate the HTML website code for this screenshot. Output only inside code fences." },
            { type: "image_url", image_url: { url: data:image/png;base64,${base64Image} } },
          ],
        },
      ],
    });

    // ✅ Extract text
    const msgContent = response.choices[0]?.message?.content || "";

    // ✅ Pull only the HTML code inside 
    const codeMatch = msgContent.match(/(?:html)?([\s\S]*?)```/i);
    const code = codeMatch ? codeMatch[1].trim() : msgContent.trim();

    return NextResponse.json({ code, raw: msgContent });
  } catch (error: any) {
    console.error("🔥 Error in website-from-image route:", error.response?.data || error.message || error);
    return NextResponse.json(
      { error: error.message || "Failed to generate website" },
      { status: 500 }
    );
  }
}