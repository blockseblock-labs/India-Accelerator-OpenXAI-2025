export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  isStreaming?: boolean
}

export interface ChatResponse {
  message: ChatMessage
  error?: string
}

export type StreamingCallback = (content: string, isComplete: boolean) => void

export class ChatService {
  private static instance: ChatService
  private messages: ChatMessage[] = []
  private readonly STORAGE_KEY = "futuristic-chat-history"

  static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService()
    }
    return ChatService.instance
  }

  constructor() {
    this.loadMessagesFromStorage()
  }

  private saveMessagesToStorage(): void {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const serializedMessages = JSON.stringify(
          this.messages.map((msg) => ({
            ...msg,
            timestamp: msg.timestamp.toISOString(), // Convert Date to string for storage
          })),
        )
        localStorage.setItem(this.STORAGE_KEY, serializedMessages)
      }
    } catch (error) {
      console.warn("[v0] Failed to save messages to localStorage:", error)
    }
  }

  private loadMessagesFromStorage(): void {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const stored = localStorage.getItem(this.STORAGE_KEY)
        if (stored) {
          const parsedMessages = JSON.parse(stored)
          this.messages = parsedMessages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp), // Convert string back to Date
          }))
        }
      }
    } catch (error) {
      console.warn("[v0] Failed to load messages from localStorage:", error)
      this.messages = []
    }
  }

  async sendMessage(content: string, onStream?: StreamingCallback): Promise<ChatResponse> {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    }

    this.messages.push(userMessage)
    this.saveMessagesToStorage()

    // Create assistant message placeholder for streaming
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    }

    this.messages.push(assistantMessage)

    try {
      console.log("[v0] Sending request to /api/chat...")

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: this.messages.slice(0, -1), // Don't include the placeholder
        }),
      })

      console.log("[v0] Response status:", response.status)

      if (!response.ok) {
        const data = await response.json()
        console.log("[v0] Response error:", data)
        throw new Error(data.error || "Failed to send message")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ""

      if (reader) {
        console.log("[v0] Starting to read stream...")
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split("\n").filter((line) => line.startsWith("data: "))

          for (const line of lines) {
            try {
              const data = JSON.parse(line.slice(6)) // Remove "data: " prefix
              if (data.content) {
                fullContent += data.content
                assistantMessage.content = fullContent
                onStream?.(fullContent, data.done || false)
              }
            } catch (e) {
              // Skip invalid JSON
              continue
            }
          }
        }
        console.log("[v0] Stream completed, full content:", fullContent)
      }

      assistantMessage.isStreaming = false
      this.saveMessagesToStorage()
      return { message: assistantMessage }
    } catch (error) {
      console.error("[v0] Chat service error:", error)
      assistantMessage.content = "Sorry, I encountered an error. Please make sure Ollama is running."
      assistantMessage.isStreaming = false
      this.saveMessagesToStorage()

      return {
        message: assistantMessage,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  updateMessageContent(messageId: string, content: string): void {
    const message = this.messages.find((m) => m.id === messageId)
    if (message) {
      message.content = content
      this.saveMessagesToStorage()
    }
  }

  getMessages(): ChatMessage[] {
    return [...this.messages]
  }

  clearMessages(): void {
    this.messages = []
    this.saveMessagesToStorage()
  }
}
