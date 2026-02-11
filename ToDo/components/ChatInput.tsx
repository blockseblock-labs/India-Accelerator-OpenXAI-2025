"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Send } from "lucide-react"

interface ChatInputProps {
  onSendMessage: (message: string) => void
  isLoading: boolean
}

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("")
  const [inputFocused, setInputFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    onSendMessage(input.trim())
    setInput("")
  }

  const focusInput = () => {
    inputRef.current?.focus()
  }

  return (
    <div className="glass-intense border-t border-border/50 p-4 md:p-6 backdrop-blur-xl">
      <form onSubmit={handleSubmit} className="flex gap-2 md:gap-3">
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          placeholder="Type your message..."
          disabled={isLoading}
          className={`
            flex-1 glass focus:neon-border transition-all duration-300 
            focus:glow-secondary/50 font-sans text-sm md:text-base
            ${inputFocused ? "animate-expand-focus border-cyan-400/50 shadow-lg shadow-cyan-400/20" : "border-border/30"}
            bg-white/5 backdrop-blur-xl
          `}
        />
        <Button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="bg-gradient-to-r from-purple-500 to-cyan-400 hover:from-purple-600 hover:to-cyan-500 transition-all duration-300 hover:scale-105 active:scale-95 px-4 md:px-6 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
        >
          <Send className="w-4 h-4 md:w-5 md:h-5" />
        </Button>
      </form>
      <p className="text-xs text-muted-foreground mt-3 text-center font-mono">
        <span className="hidden md:inline">Enter to send • CTRL+K for commands • CTRL+T to toggle theme • CTRL+E to export</span>
        <span className="md:hidden">Enter to send • Tap menu for options</span>
      </p>
    </div>
  )
}
