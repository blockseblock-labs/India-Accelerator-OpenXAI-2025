import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured. Please set OPENAI_API_KEY environment variable." },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const data = await request.json();
    const emailContent = data.message;

    if (!emailContent || emailContent.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide email content to summarize." },
        { status: 400 }
      );
    }

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that specializes in summarizing emails. Provide clear, concise summaries that capture the key points, action items, and important details. Format your response in a well-structured manner with bullet points where appropriate."
        },
        {
          role: "user",
          content: `Please summarize the following email:\n\n${emailContent}`
        }
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    const summary = response.choices[0]?.message?.content || "Unable to generate summary.";

    return NextResponse.json({ message: summary });
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    return NextResponse.json(
      { error: error.message ?? "Failed to generate email summary. Please try again." },
      { status: 500 }
    );
  }
}
