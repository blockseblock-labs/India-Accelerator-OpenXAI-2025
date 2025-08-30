"use client";

import React, { useState, useEffect, useRef } from "react";

type Message = {
  sender: "user" | "assistant";
  text: string;
};

export function Chat() {
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [responses, setResponses] = useState<Message[]>([]);
  const [error, setError] = useState<string>("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!loading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [loading]);

  const sendMessage = () => {
    if (!message.trim()) return;
    const userMessage = message.trim();
    setResponses((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);
    setMessage("");
    fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({
        message: userMessage,
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          await res.json().then((data) => {
            setError("");
            setResponses((prev) => [...prev, { sender: "assistant", text: data.message }]);
          });
        } else {
          await res.json().then((data) => {
            setError(data.error);
          });
        }
      })
      .finally(() => setLoading(false));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "2rem",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        color: "#f0f0f0",
      }}
    >
      <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>Personal Finance Assistant</h1>
      <p style={{ marginBottom: "1.5rem", fontSize: "1.1rem", fontWeight: "500" }}>
        Track your spending, get budget advice, and manage your finances
      </p>

      <div
        style={{
          width: "100%",
          maxWidth: "600px",
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          borderRadius: "12px",
          padding: "1rem",
          boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          overflowY: "auto",
          maxHeight: "60vh",
          marginBottom: "1rem",
        }}
      >
        {responses.length === 0 && !loading && (
          <p style={{ color: "#ccc", fontStyle: "italic" }}>
            Try asking about budgeting, expenses, or financial advice...
          </p>
        )}
        {responses.map((resp, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent: resp.sender === "user" ? "flex-end" : "flex-start",
              marginBottom: "0.75rem",
            }}
          >
            <div
              style={{
                backgroundColor: resp.sender === "user" ? "#4a90e2" : "#9b59b6",
                color: "#fff",
                padding: "0.75rem 1rem",
                borderRadius: "20px",
                maxWidth: "75%",
                whiteSpace: "pre-wrap",
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                fontSize: "1rem",
                lineHeight: "1.4",
              }}
            >
              {resp.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "0.75rem" }}>
            <div
              style={{
                backgroundColor: "#9b59b6",
                color: "#fff",
                padding: "0.75rem 1rem",
                borderRadius: "20px",
                maxWidth: "75%",
                fontSize: "1rem",
                lineHeight: "1.4",
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
              }}
            >
              Typing...
            </div>
          </div>
        )}
      </div>

      {error && (
        <div style={{ color: "#ff6b6b", marginBottom: "1rem", fontWeight: "600" }}>{error}</div>
      )}

      <div style={{ display: "flex", width: "100%", maxWidth: "600px" }}>
        <textarea
          ref={inputRef}
          rows={2}
          style={{
            flexGrow: 1,
            borderRadius: "20px",
            border: "none",
            padding: "0.75rem 1rem",
            fontSize: "1rem",
            resize: "none",
            outline: "none",
            fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          }}
          placeholder="Ask about budgeting, expenses, or financial advice..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            marginLeft: "0.75rem",
            backgroundColor: "#4a90e2",
            border: "none",
            borderRadius: "20px",
            color: "#fff",
            padding: "0 1.5rem",
            fontSize: "1rem",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "background-color 0.3s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#357ABD")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#4a90e2")}
        >
          Send
        </button>
      </div>
    </div>
  );
}
