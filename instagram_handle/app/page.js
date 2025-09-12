"use client";

import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [article, setArticle] = useState("");
  const [loading, setLoading] = useState(false);

  const generateArticle = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setArticle("");

    const res = await fetch("/api/ollama", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `Write a short, clear, and unique article about ${topic}`,
      }),
    });

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      setArticle("⚠️ No response from server.");
      setLoading(false);
      return;
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n").filter(Boolean);

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            setArticle((prev) => prev + json.response);
          }
        } catch {
          // ignore parse errors from incomplete chunks
        }
      }
    }

    setLoading(false);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 space-y-6">
      <h1 className="text-2xl font-bold">📰 AI Article Generator</h1>

      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Enter a topic..."
        className="w-full max-w-md p-2 border rounded-lg"
      />

      <button
        onClick={generateArticle}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Article"}
      </button>

      <div className="w-full max-w-2xl p-4 border rounded-lg bg-gray-50 text-left whitespace-pre-wrap min-h-[150px]">
        {article || "Your generated article will appear here..."}
      </div>
    </main>
  );
}
