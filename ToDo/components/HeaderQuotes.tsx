"use client"
import { useState, useEffect } from "react"
import { headerQuotes } from "@/data/quotes"

export function HeaderQuotes() {
  const [currentQuote, setCurrentQuote] = useState("")
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const getRandomQuote = () => headerQuotes[Math.floor(Math.random() * headerQuotes.length)]
    setCurrentQuote(getRandomQuote())

    const interval = setInterval(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentQuote(getRandomQuote())
        setIsVisible(true)
      }, 400) // Fade out duration
    }, 8000) // 8-10 seconds as requested

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="mb-4 min-h-[1.5rem] flex items-center justify-center">
      <p
        className={`text-sm md:text-base text-center font-medium bg-gradient-to-r from-purple-300 via-cyan-300 to-purple-300 bg-clip-text text-transparent transition-opacity duration-800 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {currentQuote}
      </p>
    </div>
  )
}
