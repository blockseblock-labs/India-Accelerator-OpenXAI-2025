"use client";

import { useState } from "react";

export function Chat() {
  const [emailContent, setEmailContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");

  const handleSummarize = () => {
    if (!emailContent.trim()) {
      setError("Please enter email content to summarize.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: emailContent,
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          await res.json().then((data) => {
            setError("");
            setSummary(data.message);
          });
        } else {
          await res.json().then((data) => {
            setError(data.error);
            setSummary("");
          });
        }
      })
      .catch((err) => {
        setError("Failed to connect to the server. Please try again.");
        setSummary("");
      })
      .finally(() => setLoading(false));
  };

  const handleClear = () => {
    setEmailContent("");
    setSummary("");
    setError("");
  };

  return (
    <div style={{ 
      maxWidth: "800px", 
      margin: "0 auto", 
      padding: "20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h1 style={{ color: "#333", marginBottom: "10px" }}>AI Email Summary</h1>
        <p style={{ color: "#666", fontSize: "16px" }}>
          Paste your email content below and get an AI-powered summary with key points and action items.
        </p>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ 
          display: "block", 
          marginBottom: "8px", 
          fontWeight: "bold",
          color: "#333"
        }}>
          Email Content:
        </label>
        <textarea
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          placeholder="Paste your email content here..."
          disabled={loading}
          style={{
            width: "100%",
            minHeight: "200px",
            padding: "12px",
            border: "2px solid #ddd",
            borderRadius: "8px",
            fontSize: "14px",
            fontFamily: "monospace",
            resize: "vertical",
            outline: "none",
            backgroundColor: loading ? "#f5f5f5" : "white",
          }}
        />
      </div>

      <div style={{ marginBottom: "20px", textAlign: "center" }}>
        <button
          onClick={handleSummarize}
          disabled={loading || !emailContent.trim()}
          style={{
            backgroundColor: loading || !emailContent.trim() ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: loading || !emailContent.trim() ? "not-allowed" : "pointer",
            marginRight: "10px",
          }}
        >
          {loading ? "Generating Summary..." : "Summarize Email"}
        </button>
        
        <button
          onClick={handleClear}
          disabled={loading}
          style={{
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          Clear
        </button>
      </div>

      {error && (
        <div style={{
          padding: "12px",
          backgroundColor: "#f8d7da",
          border: "1px solid #f5c6cb",
          borderRadius: "6px",
          color: "#721c24",
          marginBottom: "20px",
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {summary && (
        <div style={{ marginTop: "20px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "8px", 
            fontWeight: "bold",
            color: "#333"
          }}>
            AI Summary:
          </label>
          <div style={{
            padding: "16px",
            backgroundColor: "#d4edda",
            border: "1px solid #c3e6cb",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
            lineHeight: "1.6",
            color: "#155724",
            fontSize: "14px",
          }}>
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
