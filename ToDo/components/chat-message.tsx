"use client"
import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { ReactiveAvatar } from "@/components/reactive-avatar"
import { User } from "lucide-react"
import type { ChatMessage } from "@/lib/chat-service"

interface ChatMessageProps {
  message: ChatMessage
  isLatest?: boolean
}

export function ChatMessageComponent({ message, isLatest }: ChatMessageProps) {
  const [displayedContent, setDisplayedContent] = useState("")

  useEffect(() => {
    // Reset when a new assistant message arrives
    if (message.role === "assistant" && isLatest) {
      setDisplayedContent("")
    } else {
      setDisplayedContent(message.content)
    }
  }, [message.id, isLatest, message.role, message.content])

  useEffect(() => {
    // Typing effect for assistant messages
    if (
      message.role === "assistant" &&
      isLatest &&
      !message.isStreaming &&
      displayedContent.length < message.content.length
    ) {
      const timer = setTimeout(() => {
        setDisplayedContent(message.content.slice(0, displayedContent.length + 1))
      }, 20) // typing speed

      return () => clearTimeout(timer)
    }
  }, [displayedContent, message, isLatest])

  const getAvatarState = () => {
    if (message.isStreaming) return "responding"
    if (message.role === "assistant" && isLatest && displayedContent !== message.content) return "thinking"
    return "idle"
  }

  return (
    <div
      className={`flex gap-3 md:gap-4 ${
        message.role === "user" ? "justify-end" : "justify-start"
      } animate-slide-in-glow`}
    >
      {message.role === "assistant" && <ReactiveAvatar state={getAvatarState()} size="sm" />}

      <Card
        className={`
          max-w-[85%] md:max-w-[70%] p-4 md:p-5 transition-all duration-500 
          ${
            message.role === "user"
              ? "bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 text-white shadow-lg shadow-purple-500/30 border border-purple-400/30"
              : "glass-intense text-foreground shadow-lg shadow-blue-400/20 border border-white/20 bg-white/10"
          }
          rounded-2xl
        `}
      >
        <div className="text-sm md:text-base leading-relaxed font-sans">
          {displayedContent}
          {(message.isStreaming ||
            (message.role === "assistant" &&
              isLatest &&
              displayedContent !== message.content)) && (
            <span className="inline-block w-2 h-5 bg-gradient-to-t from-blue-400 to-purple-500 ml-1 animate-pulse rounded-sm"></span>
          )}
        </div>

        {/* Typing indicator dots */}
        {message.role === "assistant" &&
          (message.isStreaming ||
            (isLatest && displayedContent !== message.content)) && (
            <div className="flex gap-1 mt-3 items-center">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
              <span className="text-xs text-muted-foreground ml-2 font-mono opacity-70">
                AI is typing...
              </span>
            </div>
          )}

        <p className="text-xs opacity-60 mt-3 font-mono">
          {message.timestamp instanceof Date
            ? message.timestamp.toLocaleTimeString()
            : new Date(message.timestamp).toLocaleTimeString()}
        </p>
      </Card>

      {message.role === "user" && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/30">
          <User className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  )
}
