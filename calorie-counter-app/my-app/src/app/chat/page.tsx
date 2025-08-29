"use client";

import { useState } from "react";

export default function Chat() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.response }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold text-green-600 text-center mb-8">NutriAI Chat Bot</h1>
      <p className="text-lg text-gray-700 text-center mb-6">
        Ask for healthy recipes, weekly meal timetables, or nutrition advice.
      </p>
      <div className="bg-white rounded-lg shadow-lg p-6 h-96 overflow-y-auto mb-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-4 p-3 rounded-lg ${
              msg.role === "user" ? "bg-blue-100 text-right" : "bg-green-100"
            }`}
          >
            <strong className="text-gray-800">{msg.role === "user" ? "You" : "NutriAI"}:</strong>{" "}
            <span className="text-gray-700">{msg.content}</span>
          </div>
        ))}
        {loading && (
          <div className="text-center text-gray-500 animate-pulse">Thinking...</div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-grow p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-teal-500 text-white px-6 py-3 rounded-lg hover:bg-teal-600 transition disabled:bg-gray-400"
        >
          Send
        </button>
      </form>
    </div>
  );
}