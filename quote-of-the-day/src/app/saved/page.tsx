"use client"

import { Card, CardContent } from "@/components/ui/card"
import useSavedQuotes from "@/hooks/useSavedQuotes"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export default function SavedQuotesPage() {
  const { savedQuotes } = useSavedQuotes()

  const colors = [
    "from-pink-400 to-rose-500",
    "from-purple-400 to-indigo-500",
    "from-green-400 to-emerald-500",
    "from-blue-400 to-cyan-500",
    "from-orange-400 to-yellow-500"
  ]

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 animate-gradient-x p-6 text-white">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        <Card className="p-8 rounded-3xl shadow-2xl backdrop-blur-xl border border-white/20 bg-white/10">
          <CardContent>
            <h1 className="text-3xl font-bold text-center mb-8">💎 Saved Quotes</h1>

            {savedQuotes.length === 0 ? (
              <p className="text-center text-white/90">No saved quotes yet. Go add some wisdom! 🌟</p>
            ) : (
              <ul className="space-y-4">
                {savedQuotes.map((q, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-5 rounded-2xl shadow-lg text-lg font-semibold bg-gradient-to-r ${colors[i % colors.length]} text-white`}
                  >
                    {q}
                  </motion.li>
                ))}
              </ul>
            )}

            <div className="flex justify-center mt-8">
              <Link href="/">
                <Button className="text-lg px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg hover:scale-105 hover:from-purple-600 hover:to-indigo-500 transition">
                  ⬅ Back
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  )
}
