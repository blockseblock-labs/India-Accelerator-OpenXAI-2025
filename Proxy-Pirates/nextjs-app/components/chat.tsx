"use client";

import { useState } from "react";

export function Chat() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#f9f9f9",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          backgroundColor: "#fff",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          textAlign: "center",
        }}
      >
        <h2 style={{ marginBottom: "16px", color: "#333" }}>Chat with Bot</h2>

        {error && (
          <p style={{ color: "red", marginBottom: "10px" }}>{error}</p>
        )}
        {response && (
          <p
            style={{
              backgroundColor: "#f1f1f1",
              padding: "10px",
              borderRadius: "6px",
              marginBottom: "10px",
              color: "#333",
            }}
          >
            {response}
          </p>
        )}

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "10px",
          }}
        >
          <input
            disabled={loading}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "16px",
            }}
          />
          <button
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setMessage("");
              fetch("/api/chat", {
                method: "POST",
                body: JSON.stringify({
                  message,
                }),
              })
                .then(async (res) => {
                  if (res.ok) {
                    await res.json().then((data) => {
                      setError("");
                      setResponse(data.message);
                    });
                  } else {
                    await res.json().then((data) => {
                      setError(data.error);
                      setResponse("");
                    });
                  }
                })
                .finally(() => setLoading(false));
            }}
            style={{
              padding: "10px 20px",
              borderRadius: "6px",
              backgroundColor: loading ? "#999" : "#0070f3",
              color: "#fff",
              fontSize: "16px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.3s",
            }}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
