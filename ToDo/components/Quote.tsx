"use client"

import { useState, useEffect } from "react"
import { quotes } from "@/data/quotes"

export default function Quote() {
  const [currentQuote, setCurrentQuote] = useState("")
  const [isVisible, setIsVisible] = useState(true)

  // Get random quote
  const getRandomQuote = () => {
    const randomIndex = Math.floor(Math.random() * quotes.length)
    return quotes[randomIndex]
  }

  // Initialize with random quote
  useEffect(() => {
    setCurrentQuote(getRandomQuote())
  }, [])

  // Auto-rotate quotes every 8-10 seconds
  useEffect(() => {
    const interval = setInterval(
      () => {
        // Fade out
        setIsVisible(false)

        // After fade out, change quote and fade in
        setTimeout(() => {
          setCurrentQuote(getRandomQuote())
          setIsVisible(true)
        }, 300) // Half of transition duration
      },
      8000 + Math.random() * 2000,
    ) // 8-10 seconds

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full max-w-md mx-auto mb-6">
      <div
        className={`
          text-center px-4 py-2 rounded-lg
          text-sm font-medium
          bg-gradient-to-r from-todo-primary/5 to-todo-secondary/5
          text-todo-muted-foreground/80
          border border-todo-border/30
          transition-all duration-600 ease-in-out
          ${isVisible ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-1"}
        `}
      >
        {currentQuote}
      </div>
    </div>
  )
}
