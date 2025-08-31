"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import useSavedQuotes from "@/hooks/useSavedQuotes"
import Link from "next/link"

const quotes = [
  "🌟 The best way to get started is to quit talking and begin doing.",
  "🔥 Don’t let yesterday take up too much of today.",
  "💪 It’s not whether you get knocked down, it’s whether you get up.",
  "🚀 If you are working on something exciting, it will keep you motivated.",
  "✨ Success doesn’t come from what you do occasionally, but from what you do consistently."
]

export default function HomePage() {
  const [quote, setQuote] = useState("Click the button to get inspired! 🎉")
  const { saveQuote } = useSavedQuotes()

  const getRandomQuote = () => {
    const random = quotes[Math.floor(Math.random() * quotes.length)]
    setQuote(random)
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 animate-gradient-x text-white p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        <Card className="rounded-3xl shadow-2xl backdrop-blur-xl border border-white/20 bg-white/10">
          <CardContent className="p-10 flex flex-col items-center">
            <motion.p
              key={quote}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-2xl font-bold text-center text-yellow-100 mb-10"
            >
              {quote}
            </motion.p>

            <div className="flex flex-col sm:flex-row gap-6 w-full justify-center">
              <Button
                onClick={getRandomQuote}
                className="text-lg px-8 py-4 rounded-2xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold shadow-lg hover:scale-105 hover:from-orange-500 hover:to-yellow-400 transition"
              >
                🎲 New Quote
              </Button>

              <Button
                onClick={() => saveQuote(quote)}
                className="text-lg px-8 py-4 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-500 text-white font-bold shadow-lg hover:scale-105 hover:from-emerald-500 hover:to-green-400 transition"
              >
                💾 Save
              </Button>

              <Link href="/saved">
                <Button className="text-lg px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-400 to-cyan-500 text-white font-bold shadow-lg hover:scale-105 hover:from-cyan-500 hover:to-blue-400 transition">
                  📚 Saved
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  )
}
