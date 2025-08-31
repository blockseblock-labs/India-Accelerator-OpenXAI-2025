"use client";

import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "👋 Hi! I'm your Finance Assistant. Tell me your expenses and I'll help you budget." }
  ]);
  const [input, setInput] = useState("");

  const handleSend = async () => {
  if (!input.trim()) return;

  const newMessages = [...messages, { role: "user", text: input }];
  setMessages(newMessages);
  setInput("");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();
    setMessages([...newMessages, { role: "bot", text: data.reply }]);
  } catch {
    setMessages([
      ...newMessages,
      { role: "bot", text: "⚠️ Could not connect to Ollama." },
    ]);
  }
};
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-4">💰 Finance Assistant Chatbot</h1>

      <div className="w-full max-w-md bg-white shadow-md rounded-lg p-4 flex flex-col">
        <div className="flex-1 overflow-y-auto mb-4 max-h-96 space-y-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg max-w-xs ${
                msg.role === "user"
                  ? "bg-blue-500 text-white self-end ml-auto"
                  : "bg-gray-200 text-black self-start mr-auto"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="flex">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter your expense..."
            className="flex-1 border rounded-l-lg p-2 focus:outline-none"
          />
          <button
            onClick={handleSend}
            className="bg-green-500 text-white px-4 rounded-r-lg hover:bg-green-600"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}
