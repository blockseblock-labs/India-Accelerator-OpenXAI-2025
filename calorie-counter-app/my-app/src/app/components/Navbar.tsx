"use client";

import { useState, useEffect } from "react";

export default function Navbar() {
  const quotes = [
    "Eat well, live well!",
    "Fuel your body, feed your soul!",
    "Healthy eating, happy living!",
  ];
  const [quote, setQuote] = useState(quotes[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">NutriAI</h1>
        <p className="text-lg italic animate-pulse">{quote}</p>
      </div>
    </nav>
  );
}