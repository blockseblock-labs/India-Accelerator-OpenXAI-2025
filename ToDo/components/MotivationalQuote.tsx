"use client"
import { useEffect, useState } from "react"
import { motivationalQuotes } from "@/data/motivational-quotes"

export function MotivationalQuote() {
  const [quote, setQuote] = useState("")

  useEffect(() => {
    // Select a random quote on component mount
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length)
    setQuote(motivationalQuotes[randomIndex])
  }, [])

  if (!quote) return null

  return (
    <div className="text-center px-4">
      <p className="text-lg italic text-purple-400 font-medium leading-relaxed">{quote}</p>
    </div>
  )
}
