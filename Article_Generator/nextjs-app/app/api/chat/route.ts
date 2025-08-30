import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();

    // Dummy article response (mocked backend)
    const article = `Here is a dummy article about "${topic}". 
    This is just placeholder text so you can focus on developing the frontend UI. 
    Later, you can replace this with real AI integration.`;

    return NextResponse.json({ article });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
