"use client";

import { useState } from "react";

type Quote = {
  text: string;
  author?: string;
};

export default function Home() {
  const [name, setName] = useState<string>("");
  const [topic, setTopic] = useState<string>("");
  const [quotes, setQuotes] = useState<Quote[]>([]);

  const handleGenerate = async () => {
    if (!topic) {
      alert("Please select a topic first!");
      return;
    }

    try {
      const res = await fetch(`/api/quote?topic=${topic}`);
      if (!res.ok) throw new Error("Failed to fetch quotes");
      const data: Quote[] = await res.json();
      setQuotes(data);
    } catch (err) {
      console.error(err);
      alert("Error fetching quotes");
    }
  };

  // Dynamic background class
  const bgClass = topic ? `bg-${topic}` : "bg-default";

  return (
    <>
      {/* Fullscreen Background */}
      <div className={`main-bg ${bgClass}`}></div>

      {/* Page Content */}
      <div className="page-content">
        {/* Heading */}
        <h1 className="text-4xl font-extrabold mb-6 text-white drop-shadow-lg text-center">
          🌟 Quote of the Day Generator 🌟
        </h1>

        {/* Form */}
        <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-xl bg-opacity-80">
          {/* Name Input */}
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {/* Topic Selection */}
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Select a topic</option>
            <option value="sunny">☀️ Sunny Day</option>
            <option value="rainy">🌧️ Rainy Day</option>
            <option value="forest">🌲 Forest</option>
            <option value="flowers">🌸 Flowers</option>
            <option value="ocean">🌊 Ocean</option>
            <option value="mountains">🏔️ Mountains</option>
            <option value="stars">✨ Stars</option>
            <option value="friendship">🤝 Friendship</option>
            <option value="love">❤️ Love</option>
            <option value="happiness">😀 Happiness</option>
            <option value="sad">😢 Sad</option>
            <option value="motivation">💪 Motivation</option>
            <option value="wisdom">🧠 Wisdom</option>
            <option value="patience">⏳ Patience</option>
            <option value="hardwork">⚒️ Hard Work</option>
            <option value="success">🏆 Success</option>
            <option value="failure">❌ Failure</option>
            <option value="learning">📚 Learning</option>
          </select>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Generate Quotes
          </button>
        </div>

        {/* Quotes Display */}
        <div className="mt-8 space-y-4 w-full max-w-2xl">
          {quotes.length > 0 &&
            quotes.map((q, i) => (
              <div
                key={i}
                className="p-6 rounded-xl shadow-md bg-white bg-opacity-70"
              >
                <p className="text-lg font-medium text-gray-800">"{q.text}"</p>
                {q.author && (
                  <p className="mt-2 text-sm text-gray-600">– {q.author}</p>
                )}
              </div>
            ))}
        </div>
      </div>
    </>
  );
}


