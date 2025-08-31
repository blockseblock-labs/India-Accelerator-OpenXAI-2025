import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    // For testing, reverse the input message
    const responseMessage = message.split("").reverse().join("");

    return NextResponse.json({ message: responseMessage });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
  }
}
