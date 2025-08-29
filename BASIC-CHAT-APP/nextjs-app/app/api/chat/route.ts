import { NextRequest, NextResponse } from "next/server";
import ollama from "ollama";

const model = "llama3.2:1b";

// Ensure Node runtime for compatibility with the `ollama` Node client
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json().catch(() => ({}));
    const message = (data?.message ?? "").toString().trim();
    if (!message) {
      return NextResponse.json(
        { error: "Missing 'message' in request body" },
        { status: 400 }
      );
    }

    try {
      const response = await ollama.chat({
        model,
        messages: [{ role: "user", content: message }],
      });
      return NextResponse.json({ message: response.message.content });
    } catch (err: any) {
      const msg = String(err?.message ?? err);

      // Ollama daemon not reachable
      if (
        msg.includes("ECONNREFUSED") ||
        msg.includes("connect") ||
        msg.includes("ENOTFOUND") ||
        msg.includes("fetch failed")
      ) {
        return NextResponse.json(
          {
            error:
              "Cannot reach Ollama at http://127.0.0.1:11434. Please start Ollama and try again.",
          },
          { status: 503 }
        );
      }

      // Model missing: attempt to pull, then retry once
      if (
        msg.toLowerCase().includes("not found") ||
        msg.toLowerCase().includes("no such model") ||
        msg.toLowerCase().includes("does not exist")
      ) {
        try {
          // Pull the model (non-streaming) and wait until it is available
          await ollama.pull({ model, stream: false });
          const retry = await ollama.chat({
            model,
            messages: [{ role: "user", content: message }],
          });
          return NextResponse.json({ message: retry.message.content });
        } catch (pullErr: any) {
          return NextResponse.json(
            {
              error: `Failed to pull model '${model}': ${
                pullErr?.message ?? pullErr
              }`,
            },
            { status: 500 }
          );
        }
      }

      // Unknown error
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Unexpected server error" },
      { status: 500 }
    );
  }
}
