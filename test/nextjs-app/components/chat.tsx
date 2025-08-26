"use client";
import { useState, useRef, useEffect } from "react";

export function Chat() {
  const [message, setMessage] = useState("");
  const [responses, setResponses] = useState<{ role: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [responses, loading]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = message;
    setResponses((prev) => [...prev, { role: "user", content: userMessage }]);
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();

      if (res.ok) {
        setError("");
        setResponses((prev) => [...prev, { role: "ai", content: data.message }]);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch {
      setError("Failed to fetch AI response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card flex flex-col w-full max-w-lg p-6 z-10 relative">
      {/* Chat window */}
      <div className="flex-1 overflow-y-auto p-4 rounded-2xl space-y-3 h-96 bg-gradient-to-br from-purple-50 to-blue-50">
        {responses.map((msg, i) => (
          <div
            key={i}
            className={`p-3 rounded-xl max-w-[75%] break-words shadow-md ${
              msg.role === "user" ? "user-bubble" : "ai-bubble"
            }`}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-gray-600 italic">
            <div className="w-2 h-2 rounded-full animate-bounce bg-gray-600"></div>
            <div className="w-2 h-2 rounded-full animate-bounce delay-150 bg-gray-600"></div>
            <div className="w-2 h-2 rounded-full animate-bounce delay-300 bg-gray-600"></div>
            <span>AI is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error */}
      {error && <div className="text-red-500 mt-2">{error}</div>}

      {/* Input */}
      <div className="flex gap-2 mt-4">
        <input
          className="flex-1 rounded-full p-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-sm"
          disabled={loading}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
        />
        <button
          className="bg-purple-500 text-white px-6 py-3 rounded-full hover:bg-purple-600 disabled:opacity-50 font-semibold shadow-lg"
          disabled={loading}
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
}
