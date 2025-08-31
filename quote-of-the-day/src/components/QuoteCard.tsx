"use client";

import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import type { Quote } from "@/lib/quotes";

export function QuoteCard({ quote }: { quote: Quote | null }) {
  return (
    <motion.div
      key={quote ? quote.text : "placeholder"}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <Card className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl">
        <CardContent className="p-6">
          {quote ? (
            <>
              <p className="text-lg italic text-gray-700">“{quote.text}”</p>
              <p className="mt-3 font-semibold text-gray-600 text-right">
                — {quote.author}
              </p>
            </>
          ) : (
            <p className="text-gray-400 text-center">
              Pick a mood or get a random quote ✨
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
