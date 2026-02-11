"use client"

import { useEffect, useRef, useState } from "react"
import { ollamaClient } from "@/utils/ollamaClient"

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const STORAGE_KEY = "futuristic-chat-messages"

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const streamingRef = useRef(false) // prevent concurrent streams

  useEffect(() => {
    const loadPersistedMessages = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const parsedMessages = JSON.parse(saved).map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }))
          setMessages(parsedMessages)
        }
      } catch (error) {
        console.error("Failed to load persisted messages:", error)
      }
    }

    loadPersistedMessages()
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch (error) {
      console.error("Failed to persist messages:", error)
    }
  }, [messages])

  // Robust merge logic for incoming streamed chunk:
  // - if server sends the full accumulated text (incoming startsWith prev), replace last assistant content
  // - if incoming chunk already exists inside previous content, ignore (duplicate)
  // - otherwise append incoming (delta)
  const mergeChunkToLastAssistant = (incoming: string) => {
    setMessages((prev) => {
      // Defensive copy
      const copy = [...prev]

      // If no previous messages or last isn't assistant, create assistant message
      if (copy.length === 0 || copy[copy.length - 1].role !== "assistant") {
        const assistantMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "assistant",
          content: incoming,
          timestamp: new Date(),
        }
        return [...copy, assistantMessage]
      }

      const last = copy[copy.length - 1]
      const prevContent = last.content ?? ""

      // If incoming identical to prev -> nothing to do
      if (incoming === prevContent) return copy

      // If incoming starts with prevContent -> server sent full accumulated text (replace)
      if (incoming.startsWith(prevContent)) {
        const updated = { ...last, content: incoming }
        copy[copy.length - 1] = updated
        return copy
      }

      // If prev already contains incoming (duplicate small chunk) -> ignore
      if (prevContent.includes(incoming)) return copy

      // Otherwise append incoming (treat as delta)
      const updated = { ...last, content: prevContent + incoming }
      copy[copy.length - 1] = updated
      return copy
    })
  }

  const sendMessage = async (
    content: string,
    onStream?: (content: string, isComplete: boolean) => void,
  ) => {
    if (!content?.trim()) return
    if (streamingRef.current) {
      // optionally you can queue messages, but for now ignore concurrent sends
      console.warn("Already streaming a response — wait until current finishes.")
      return
    }

    streamingRef.current = true
    setIsLoading(true)

    // user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])

    // assistant placeholder
    const assistantPlaceholder: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "",
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, assistantPlaceholder])

    try {
      await ollamaClient.streamChat(content, (chunk: string, isComplete: boolean) => {
        // Merge chunk robustly into last assistant message
        mergeChunkToLastAssistant(chunk)

        // forward to optional per-chunk callback
        onStream?.(chunk, isComplete)

        // If stream ended, update state
        if (isComplete) {
          setIsLoading(false)
          streamingRef.current = false
        }
      })
    } catch (err) {
      console.error("Failed to send message:", err)
      // mark error in assistant bubble
      setMessages((prev) =>
        prev.map((m) =>
          m.role === "assistant" && m.content === ""
            ? { ...m, content: "(Error: streaming failed)" }
            : m,
        ),
      )
      setIsLoading(false)
      streamingRef.current = false
      throw err
    } finally {
      // ensure flags are cleared if ollamaClient didn't call isComplete
      setIsLoading(false)
      streamingRef.current = false
    }
  }

  const clearMessages = () => {
    setMessages([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error("Failed to clear persisted messages:", error)
    }
  }

  return {
    messages,
    isLoading,
    sendMessage,
    clearMessages,
  }
}
