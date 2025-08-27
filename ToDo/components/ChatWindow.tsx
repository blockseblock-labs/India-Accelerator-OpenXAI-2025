"use client"
import { useRef, useEffect } from "react"
import { MessageBubble } from "./MessageBubble"
import { TypingIndicator } from "./TypingIndicator"
import { ReactiveAvatar } from "./reactive-avatar"
import { Card } from "./ui/card"
import { Button } from "./ui/button"
import { Sparkles, Code, Palette, Zap } from "lucide-react"
import { HeaderQuotes } from "./HeaderQuotes"
import type { ChatMessage } from "@/hooks/useChat"

interface ChatWindowProps {
  messages: ChatMessage[]
  isLoading: boolean
  onSuggestionClick: (suggestion: string) => void
}

export function ChatWindow({ messages, isLoading, onSuggestionClick }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const quickActions = [
    { icon: Sparkles, text: "Explain quantum computing", prompt: "Explain quantum computing in simple terms" },
    { icon: Code, text: "Help me code", prompt: "Help me write better code" },
    { icon: Palette, text: "Creative writing", prompt: "Write a creative short story" },
    { icon: Zap, text: "Quick facts", prompt: "Tell me an interesting fact" },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable messages area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <Card className="glass-intense p-6 md:p-10 text-center max-w-lg mx-4 border border-white/20 shadow-2xl shadow-purple-500/10">
              <div className="relative mb-6">
                <ReactiveAvatar state="idle" size="lg" />
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/30 to-cyan-500/30 animate-pulse-glow blur-sm"></div>
              </div>
              <HeaderQuotes />
              <h2 className="text-xl md:text-2xl font-serif font-semibold mb-4 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Welcome to the Future
              </h2>
              <p className="text-muted-foreground font-sans leading-relaxed mb-6 text-sm md:text-base">
                Experience next-generation AI conversation with real-time streaming, interactive features, and cyberpunk
                aesthetics.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => onSuggestionClick(action.prompt)}
                    className="glass hover:glow-secondary/50 transition-all duration-300 bg-transparent border-border/30 hover:border-cyan-400/50 flex items-center gap-2 hover:scale-105 active:scale-95 w-full min-h-[2.5rem] px-3 py-2 text-left justify-start"
                  >
                    <action.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-xs sm:text-sm truncate">{action.text}</span>
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4 font-mono hidden md:block">
                Press CTRL+K to open command palette
              </p>
              <p className="text-xs text-muted-foreground mt-4 font-mono md:hidden">Tap the menu button for options</p>
            </Card>
          </div>
        )}

        {messages.map((message, index) => (
          <div key={message.id} className="space-y-2">
            <MessageBubble message={message} isLatest={index === messages.length - 1} />
          </div>
        ))}

        {/* Assistant typing indicator */}
        {isLoading && <TypingIndicator />}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* ✅ Fixed footer (your todo/status/input) */}
      <div className="border-t border-border/20 bg-background/80 backdrop-blur-md p-4">
        {/* Replace below with your actual Todo/status component */}
        <p className="text-sm text-muted-foreground font-mono"></p>
      </div>
    </div>
  )
}
