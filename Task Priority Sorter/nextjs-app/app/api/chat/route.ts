import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const res = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama3:latest",
      messages: [
        {
          role: "system",
          content: `You are a smart and casual assistant.  
If the user sends you normal short input, reply casually like a friend.  

BUT — if the user sends a structured list (like tasks, todos, schedule, or priorities),  
organize them into a **clear Markdown table** with columns: Priority, Task, Notes, Suggested Time.  
Use emojis (🔴🟠🟡🟢) for priority levels.  
Keep tables neat and concise.`,
        },
        ...messages,
      ],
      stream: false,
    }),
  });

  const data = await res.json();
  return NextResponse.json(data);
}
