"use client";
import React, { useState } from "react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

export default function Chat() {
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([]);

  const sendMessage = async (message: string) => {
    setMessages((prev) => [...prev, { sender: "user", text: message }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { sender: "bot", text: "⚠️ Error contacting AI" }]);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white shadow-lg rounded-2xl p-4 mt-10">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        🤖 Rexit Chatbot
      </h1>

      <div className="h-80 overflow-y-auto border p-2 mb-4 rounded-xl bg-gray-50">
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} sender={msg.sender} text={msg.text} />
        ))}
      </div>

      <ChatInput onSend={sendMessage} />
    </div>
  );
}
