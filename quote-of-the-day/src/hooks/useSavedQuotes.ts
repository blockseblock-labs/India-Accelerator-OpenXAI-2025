"use client"

import { useState, useEffect } from "react"

export default function useSavedQuotes() {
  const [savedQuotes, setSavedQuotes] = useState<string[]>([])

  // Load saved quotes from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("savedQuotes")
    if (stored) {
      setSavedQuotes(JSON.parse(stored))
    }
  }, [])

  // Save new quote
  const saveQuote = (quote: string) => {
    if (!savedQuotes.includes(quote)) {
      const updated = [...savedQuotes, quote]
      setSavedQuotes(updated)
      localStorage.setItem("savedQuotes", JSON.stringify(updated))
    }
  }

  return { savedQuotes, saveQuote }
}
