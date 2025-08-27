"use client"
import { useState, useEffect } from "react"
import { quotes } from "@/data/quotes"

export function Quotes() {
  const [currentQuote, setCurrentQuote] = useState("")
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const getRandomQuote = () => quotes[Math.floor(Math.random() * quotes.length)]
    setCurrentQuote(getRandomQuote())

    const interval = setInterval(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentQuote(getRandomQuote())
        setIsVisible(true)
      }, 300) // Half of transition duration
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-[2rem] flex items-center justify-center">
      <p
        className={`text-sm md:text-base text-center text-muted-foreground transition-opacity duration-600 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {currentQuote}
      </p>
    </div>
  )
}
