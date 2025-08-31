"use client";

import React, { useState, useRef, useEffect } from "react";

type Message = { text: string; fromUser: boolean; timestamp: string };

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isSending) return;

    const userMessage = input.trim();
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setMessages((prev) => [...prev, { text: userMessage, fromUser: true, timestamp }]);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      if (data.message) {
        setMessages((prev) => [...prev, { text: data.message, fromUser: false, timestamp: botTimestamp }]);
      } else {
        setMessages((prev) => [...prev, { text: "No response from model", fromUser: false, timestamp: botTimestamp }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { text: "Error contacting API", fromUser: false, timestamp: "" }]);
      console.error("sendMessage error:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <main className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col h-[80vh]">
        <header className="bg-purple-600 text-white py-4 px-6 rounded-t-xl font-semibold text-xl">
          Chatbot Demo
        </header>

        <section className="flex-grow overflow-y-auto px-6 py-4 space-y-4 bg-gray-50 scrollbar-thin scrollbar-thumb-purple-400 scrollbar-track-purple-100">
          {messages.length === 0 && (
            <p className="text-center text-gray-500 mt-12">Start the conversation...</p>
          )}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col max-w-[70%] ${
                msg.fromUser ? "self-end items-end" : "self-start items-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-xl break-words whitespace-pre-wrap ${
                  msg.fromUser
                    ? "bg-purple-600 text-white rounded-br-none"
                    : "bg-white border border-gray-300 rounded-bl-none text-black"
                } shadow-sm`}
              >
                {msg.text}
              </div>
              {msg.timestamp && (
                <span className="text-xs text-gray-400 mt-1 select-none">{msg.timestamp}</span>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </section>

        <footer className="border-t border-gray-200 px-6 py-4 flex space-x-4 items-center rounded-b-xl">
          <textarea
            rows={2}
            className="flex-grow border border-gray-300 rounded-xl p-3 resize-none focus:outline-purple-400 focus:ring-2 focus:ring-purple-300 text-black"
            placeholder={isSending ? "Waiting for response..." : "Type your message..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Chat input"
            disabled={isSending}
            spellCheck={true}
          />
          <button
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl px-6 py-3 disabled:opacity-50 transition"
            onClick={sendMessage}
            disabled={isSending}
            aria-label="Send message"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </footer>
      </div>
    </main>
  );
}
