"use client"
import { useState, useEffect } from "react"
import { welcomeQuotes } from "@/data/welcome-quotes"

export function WelcomeSection() {
  const [currentQuote, setCurrentQuote] = useState("")
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Select random quote on component mount
    const randomQuote = welcomeQuotes[Math.floor(Math.random() * welcomeQuotes.length)]
    setCurrentQuote(randomQuote)

    // Trigger fade-in animation
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="text-center py-8 px-4 max-w-2xl mx-auto">
      {/* Animated Quote */}
      <div
        className={`transition-all duration-1000 ease-out transform ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <p className="text-lg md:text-xl font-medium italic text-purple-600 dark:text-purple-400 mb-6 leading-relaxed">
          {currentQuote}
        </p>
      </div>

      {/* Title */}
      <div
        className={`transition-all duration-1000 delay-300 ease-out transform ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          Welcome to ToDo - Your AI Task Buddy
        </h1>
      </div>

      {/* Description */}
      <div
        className={`transition-all duration-1000 delay-500 ease-out transform ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <p className="text-base md:text-lg text-muted-foreground italic leading-relaxed">
          Simplify your tasks with AI — plan your day, set goals, and get inspired while staying productive.
        </p>
      </div>

      {/* Subtle gradient background effect */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-purple-50/30 via-transparent to-blue-50/30 dark:from-purple-900/10 dark:via-transparent dark:to-blue-900/10 rounded-2xl"></div>
    </div>
  )
}
