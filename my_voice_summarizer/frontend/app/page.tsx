"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [summary, setSummary] = useState("");
  const recognitionRef = useRef<any>(null); // use any to avoid TS errors

  const toggleListening = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech Recognition is not supported. Use Chrome.");
      return;
    }

    if (!recognitionRef.current) {
      const SpeechRecognition =
        (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
      };
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const summarize = () => {
    if (!text) return;
    const words = text.split(" ");
    const short = words.slice(0, Math.min(20, words.length)).join(" ");
    setSummary(short + (words.length > 20 ? " ..." : ""));
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>🎤 Voice to Text Summarizer</h1>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Speak or type here..."
        style={{ width: "100%", minHeight: "150px", padding: "1rem", fontSize: "1rem", borderRadius: "8px", border: "1px solid #ccc", marginBottom: "1rem" }}
      />

      <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
        <button
          onClick={toggleListening}
          style={{
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
            borderRadius: "8px",
            border: "none",
            backgroundColor: listening ? "#ff4d4f" : "#4caf50",
            color: "#fff",
            cursor: "pointer",
            transition: "0.3s",
          }}
        >
          {listening ? "⏹ Stop Recording" : "🎙 Start Recording"}
        </button>

        <button
          onClick={summarize}
          style={{
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "#1890ff",
            color: "#fff",
            cursor: "pointer",
            transition: "0.3s",
          }}
        >
          📄 Summarize
        </button>
      </div>

      <div style={{ marginTop: "1rem" }}>
        <p>{listening ? "🎙 Listening..." : "⏹ Not recording"}</p>
        {summary && (
          <p>
            <b>Summary:</b> {summary}
          </p>
        )}
      </div>
    </div>
  );
}
  