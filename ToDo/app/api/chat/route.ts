// app/api/chat/route.ts
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Messages array is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    console.log("[API] Connecting to Ollama /api/chat...")

    let ollamaResponse: Response
    let isUsingMock = false

    try {
      ollamaResponse = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.1:8b", // 👈 change to your model
          messages,
          stream: true,
        }),
      })

      if (!ollamaResponse.ok) {
        throw new Error(`Ollama responded with status: ${ollamaResponse.status}`)
      }

      console.log("[API] Connected successfully to Ollama")
    } catch (err) {
      console.error("[API] Ollama not available, using mock:", err)
      isUsingMock = true
      const mockResponse = createMockResponse(messages)
      ollamaResponse = new Response(mockResponse, {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }

    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const stream = new ReadableStream({
      async start(controller) {
        if (isUsingMock) {
          const mockText = `🤖 Mock AI: "${messages[messages.length - 1]?.content}". In a real setup, this would be streamed from Ollama.`
          for (const word of mockText.split(" ")) {
            const streamData = JSON.stringify({ content: word + " ", done: false })
            controller.enqueue(encoder.encode(`data: ${streamData}\n\n`))
            await new Promise((r) => setTimeout(r, 50))
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`))
          controller.close()
          return
        }

        // ✅ Real Ollama streaming
        const reader = ollamaResponse.body?.getReader()
        if (!reader) {
          controller.close()
          return
        }

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            const lines = chunk.split("\n").filter((line) => line.trim())

            for (const line of lines) {
              const cleanLine = line.replace(/^data:\s*/, "")
              if (!cleanLine.startsWith("{")) continue

              try {
                const data = JSON.parse(cleanLine)

                if (data.message?.content) {
                  // ✅ Directly stream what Ollama sends (don’t diff!)
                  const streamData = JSON.stringify({ content: data.message.content, done: false })
                  controller.enqueue(encoder.encode(`data: ${streamData}\n\n`))
                }

                if (data.done) {
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`))
                  controller.close()
                  return
                }
              } catch (err) {
                console.warn("[API] Skipping invalid JSON:", err)
              }
            }
          }
        } catch (error) {
          console.error("[API] Streaming error:", error)
          controller.error(error)
        } finally {
          reader.releaseLock()
        }
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error) {
    console.error("[API] Chat error:", error)
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    )
  }
}

// ✅ mock fallback
function createMockResponse(messages: any[]): string {
  return JSON.stringify({
    message: { role: "assistant", content: `Mock reply to: "${messages[messages.length - 1]?.content}"` },
    done: true,
  })
}

// ✅ health check
export async function GET() {
  return NextResponse.json({
    status: "Chat API running",
    models: ["llama3.1:8b"],
    endpoint: "/api/chat",
  })
}
