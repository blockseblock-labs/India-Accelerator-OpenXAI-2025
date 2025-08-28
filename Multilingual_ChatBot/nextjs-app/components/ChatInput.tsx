"use client";
import React, { useState } from "react";

interface Props {
  onSend: (msg: string) => void;
  onVoice: () => void;
  lang: string;
  onLangChange: (lang: string) => void;
}
interface Props {
  onSend: (msg: string) => void;
  onVoice: () => void;
  lang: string;
  onLangChange: (lang: string) => void;
  darkMode?: boolean; // add this
}


const LANGS = [
  { code: "en-US", label: "English (US)" },
  { code: "hi-IN", label: "Hindi (IN)" },
  { code: "ne-NP", label: "Nepali (NP)" },
  { code: "bn-IN", label: "Bengali (IN)" },
  { code: "ta-IN", label: "Tamil (IN)" },
];

export default function ChatInput({ onSend, onVoice, lang, onLangChange }: Props) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    const trimmed = input.trim();
    if (trimmed) {
      onSend(trimmed);
      setInput("");
    }
  };

  return (
    <div className="flex flex-col gap-2 p-4 border-t bg-gray-50">
      <div className="flex items-center gap-2">
        <select
          value={lang}
          onChange={(e) => onLangChange(e.target.value)}
          className="px-3 py-2 border rounded-lg bg-white text-gray-900"
          aria-label="Language"
        >
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>

        <button
          onClick={onVoice}
          className="px-3 py-2 rounded-lg border shadow bg-white hover:bg-gray-100 active:scale-[0.98] text-gray-900"
          title="Click to speak"
        >
          🎤 Speak
        </button>

        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1 px-4 py-2 border rounded-lg bg-white text-gray-900"
            placeholder="Type a message..."
          />
          <button
            onClick={handleSend}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white shadow hover:bg-indigo-700 active:scale-[0.98]"
          >
            Send
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-500">
        Tip: STT/TTS language follows the selector. Works best in Chrome/Edge.
      </p>
    </div>
  );
}
