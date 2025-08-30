"use client";
import { useState } from "react";

export default function HomePage() {
  const [topic, setTopic] = useState("");
  const [article, setArticle] = useState("");
  const [loading, setLoading] = useState(false);

  const generateArticle = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setArticle("");

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    });

    const data = await res.json();
    setArticle(data.article);
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="text-3xl font-bold">AI Article Generator</h1>
      
      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Enter a topic..."
        className="w-full max-w-md p-3 border rounded-xl shadow"
      />

      <button
        onClick={generateArticle}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Article"}
      </button>

      {article && (
        <div className="w-full max-w-2xl p-4 border rounded-xl bg-white shadow">
          <h2 className="text-xl font-semibold mb-2">Generated Article</h2>
          <p className="whitespace-pre-wrap">{article}</p>
        </div>
      )}
    </div>
  );
}
