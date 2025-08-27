"use client"

import { Button } from "@/components/ui/button"
import { Sparkles, Brain, Lightbulb, Code, BookOpen, Zap } from "lucide-react"

interface SmartSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void
  isVisible: boolean
}

export function SmartSuggestions({ onSuggestionClick, isVisible }: SmartSuggestionsProps) {
  const suggestions = [
    {
      icon: Brain,
      text: "Summarize",
      prompt: "Please summarize the key points from our conversation so far",
      color: "text-primary",
    },
    {
      icon: Lightbulb,
      text: "Explain Simply",
      prompt: "Can you explain that in simpler terms?",
      color: "text-secondary",
    },
    {
      icon: Sparkles,
      text: "Generate Idea",
      prompt: "Give me a creative idea related to what we're discussing",
      color: "text-accent",
    },
    {
      icon: Code,
      text: "Code Example",
      prompt: "Show me a code example for this concept",
      color: "text-primary",
    },
    {
      icon: BookOpen,
      text: "Learn More",
      prompt: "What else should I know about this topic?",
      color: "text-secondary",
    },
    {
      icon: Zap,
      text: "Quick Fact",
      prompt: "Tell me a new interesting fact",
      color: "text-accent",
    },
  ]

  if (!isVisible) return null

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {suggestions.map((suggestion, index) => (
        <Button
          key={index}
          variant="outline"
          size="sm"
          onClick={() => onSuggestionClick(suggestion.prompt)}
          className="glass hover:glow-secondary/30 transition-all duration-300 bg-transparent border-border/30 hover:border-secondary/50 flex items-center gap-2 whitespace-nowrap animate-in slide-in-from-bottom-2"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <suggestion.icon className={`w-4 h-4 ${suggestion.color}`} />
          {suggestion.text}
        </Button>
      ))}
    </div>
  )
}
