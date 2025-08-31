"use client";

import React, { useState } from "react";

export function Chat() {
  const [loading, setLoading] = useState(false);
  const [dailyQuote, setDailyQuote] = useState("");
  const [error, setError] = useState("");
  const [mood, setMood] = useState("");
  const [moodQuote, setMoodQuote] = useState("");
  const [moodLoading, setMoodLoading] = useState(false);

  // Fetch a quote of the day on initial load
  React.useEffect(() => {
    setLoading(true);
    fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: "Give me a motivational quote of the day." }),
    })
      .then(async (res) => {
        if (res.ok) {
          await res.json().then((data) => {
            setError("");
            setDailyQuote(data.message);
          });
        } else {
          await res.json().then((data) => {
            setError(data.error);
            setDailyQuote("");
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleMoodQuote = () => {
    if (!mood) return;
    setMoodLoading(true);
    setMoodQuote("");
    fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: `Give me a motivational quote for someone feeling ${mood}.` }),
    })
      .then(async (res) => {
        if (res.ok) {
          await res.json().then((data) => {
            setError("");
            setMoodQuote(data.message);
          });
        } else {
          await res.json().then((data) => {
            setError(data.error);
            setMoodQuote("");
          });
        }
      })
      .finally(() => setMoodLoading(false));
  };

  return (
    <div style={{
      width: "100vw",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      background: "linear-gradient(135deg, #18181b 0%, #312e81 100%)",
      fontFamily: "Segoe UI, Arial, sans-serif",
      color: "#e0e7ff",
      overflow: "hidden"
    }}>
      {/* Motivational Stickers */}
      <img src="/sticker1.png" alt="Motivation" style={{ position: "absolute", top: 40, left: 40, width: 80, opacity: 0.18, zIndex: 0 }} />
      <img src="/sticker2.png" alt="Motivation" style={{ position: "absolute", bottom: 60, right: 60, width: 90, opacity: 0.16, zIndex: 0 }} />
      <img src="/sticker3.png" alt="Motivation" style={{ position: "absolute", top: 120, right: 120, width: 70, opacity: 0.14, zIndex: 0 }} />
      <div style={{
        maxWidth: 480,
        width: "100%",
        padding: 32,
        borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
        background: "rgba(24,24,27,0.95)",
        position: "relative",
        zIndex: 1
      }}>
        {/* Logo */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 10 }}>
          <img src="/logo.png?v=2" alt="Quote Giver Logo" style={{ width: 56, height: 56, borderRadius: 12, boxShadow: "0 2px 8px #818cf8" }} />
        </div>
        <h1 style={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: "2.1em",
          marginBottom: 12,
          color: "#818cf8",
          letterSpacing: "-1px"
        }}>Quote of the Day</h1>
      <div style={{
        minHeight: 80,
        margin: "24px 0",
        fontSize: "1.3em",
        color: "#e0e7ff",
        textAlign: "center",
        fontStyle: "italic",
        background: "#27272a",
        borderRadius: 12,
        boxShadow: "0 2px 8px rgba(129,140,248,0.13)",
        padding: "24px 18px"
      }}>
        {loading ? <span style={{ color: "#818cf8" }}>Loading...</span> : dailyQuote}
      </div>
      <h2 style={{ textAlign: "center", color: "#a5b4fc", marginTop: 32 }}>Get a Quote for Your Mood</h2>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, margin: "18px 0" }}>
        <input
          type="text"
          value={mood}
          onChange={e => setMood(e.target.value)}
          placeholder="Enter your mood (e.g. happy, sad, stressed)"
          style={{
            padding: "10px 16px",
            borderRadius: 8,
            border: "1px solid #818cf8",
            background: "#18181b",
            color: "#e0e7ff",
            fontSize: "1em",
            outline: "none",
            width: 220
          }}
        />
        <button
          disabled={moodLoading || !mood}
          onClick={handleMoodQuote}
          style={{
            padding: "10px 18px",
            fontSize: "1em",
            fontWeight: 600,
            color: "#fff",
            background: moodLoading ? "#6366f1" : "#818cf8",
            border: "none",
            borderRadius: 8,
            boxShadow: "0 2px 8px rgba(129,140,248,0.18)",
            cursor: moodLoading ? "not-allowed" : "pointer",
            transition: "background 0.2s"
          }}
        >
          {moodLoading ? "Fetching..." : "Get Mood Quote"}
        </button>
      </div>
      <div style={{
        minHeight: 60,
        margin: "18px 0",
        fontSize: "1.15em",
        color: "#e0e7ff",
        textAlign: "center",
        fontStyle: "italic",
        background: "#27272a",
        borderRadius: 10,
        boxShadow: "0 2px 8px rgba(129,140,248,0.10)",
        padding: "18px 14px"
      }}>
        {moodLoading ? <span style={{ color: "#818cf8" }}>Loading...</span> : moodQuote}
      </div>
      {error && <div style={{ color: "#f87171", textAlign: "center", marginBottom: 12 }}>{error}</div>}
        <div style={{ textAlign: "center", marginTop: 28, fontSize: "0.95em", color: "#a5b4fc" }}>
          Let AI help you!
        </div>
      </div>
    </div>
  );
}
