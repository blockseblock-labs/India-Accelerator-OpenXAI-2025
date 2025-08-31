import { createUser } from "@/db/queries";
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
    const user = await currentUser();

    if (!user) {
        return new Response("Unauthorized", { status: 401 });
    }

    await createUser({ email: user.primaryEmailAddress?.emailAddress ?? "example@gmail.com", id: user.id, name: user.fullName ?? "username"})

    return NextResponse.json({ message: "User created" });
}

