export interface OllamaResponse {
  response: string
  done: boolean
}

class OllamaClient {
  private baseUrl = "http://localhost:11434"

  async streamChat(message: string, onChunk: (chunk: string, isComplete: boolean) => void): Promise<void> {
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: message }],
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("No response body")
      }

      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() || ""

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6)
            if (data === "[DONE]") {
              onChunk("", true)
              return
            }

            try {
              const parsed = JSON.parse(data)
              if (parsed.content) {
                onChunk(parsed.content, false)
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      onChunk("", true)
    } catch (error) {
      console.error("Ollama client error:", error)
      throw error
    }
  }
}

export const ollamaClient = new OllamaClient()
