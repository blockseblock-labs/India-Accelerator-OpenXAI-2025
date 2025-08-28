// app/api/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_here";

async function getUserId(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(authHeader.split(" ")[1], JWT_SECRET) as { id: string };
      return decoded.id;
    } catch {}
  }
  return "anonymous";
}

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("chatbot");
    const collection = db.collection("messages");

    const userId = await getUserId(req);

    const messages = await collection.find({ userId }).sort({ createdAt: 1 }).toArray();
    return NextResponse.json(messages);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("chatbot");
    const collection = db.collection("messages");

    const userId = await getUserId(req);
    const { sender, text } = await req.json();

    if (!sender || !text) return NextResponse.json({ error: "Missing sender or text" }, { status: 400 });

    const newMsg = { userId, sender, text, createdAt: new Date() };
    await collection.insertOne(newMsg);

    return NextResponse.json(newMsg, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 });
  }
}
