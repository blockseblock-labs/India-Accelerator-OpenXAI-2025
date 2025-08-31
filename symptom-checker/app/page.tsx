"use client";

/**
 * page.tsx - Full-featured HealthBot AI Chat UI (TypeScript, React + Framer Motion)
 *
 * Features included:
 * - Intro poster / hero with animated background (client-only random dots to avoid hydration mismatch)
 * - Animated Start Chat button
 * - Sidebar with chat history, new chat, rename, delete
 * - Floating sidebar toggle for mobile
 * - Chat area with message bubbles, typing indicator, and scroll-to-bottom button
 * - Quick symptom suggestion buttons (auto-fill input + send)
 * - Disclaimer banner
 * - Dark mode toggle
 * - Auto-resize textarea and send-on-Enter
 * - LocalStorage persistence of chat history
 *
 * Drop into: app/chatbot/page.tsx (or equivalent). Requires:
 *   npm install framer-motion @iconify/react
 *
 * Notes:
 * - Background dots positions are generated inside useEffect (client-only) to prevent SSR hydration errors.
 * - This file intentionally keeps everything in one place for copy/paste.
 */

import React, { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";

/* ----------------------------- Types ----------------------------- */

type Message = {
  role: "user" | "bot";
  content: string;
  time?: string;
};

type ChatHistory = {
  title: string;
  messages: Message[];
  createdAt?: string;
};

/* ------------------------ BackgroundDots ------------------------- */
/**
 * Client-only animated dots. Positions are generated in useEffect to avoid SSR/client mismatch.
 */
function BackgroundDots({ count = 28 }: { count?: number }) {
  const [dots, setDots] = useState<{ top: string; left: string; delay: number }[]>([]);

  useEffect(() => {
    const positions = Array.from({ length: count }).map((_, i) => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 3,
    }));
    setDots(positions);
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {dots.map((d, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full opacity-30"
          style={{ top: d.top, left: d.left }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -12, 0] }}
          transition={{
            duration: 4 + (i % 6),
            repeat: Infinity,
            ease: "easeInOut",
            delay: d.delay,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------- Storage Helpers ------------------------ */

const STORAGE_KEY = "healthbot_chat_history_v1";

function loadHistory(): ChatHistory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

function saveHistory(history: ChatHistory[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // ignore
  }
}

/* ----------------------------- Page ------------------------------ */

export default function Page() {
  // messages currently visible in active chat
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [history, setHistory] = useState<ChatHistory[]>([
    { title: "Headache Check", messages: [], createdAt: new Date().toISOString() },
    { title: "Fever Symptoms", messages: [], createdAt: new Date().toISOString() },
  ]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [showScrollBtn, setShowScrollBtn] = useState<boolean>(false);

  const chatBodyRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  /* -------------------- Boot & hydration-safe loads -------------------- */
  useEffect(() => {
    // load persisted history (client-only)
    const saved = loadHistory();
    if (saved.length > 0) {
      setHistory(saved);
      setActiveIndex(0);
      setMessages(saved[0].messages ?? []);
    } else {
      // use initial history (already set) and make sure messages are synced
      setMessages(history[0]?.messages ?? []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // apply dark class
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  /* ------------------------- Chat helpers ------------------------- */

  function formatTimeISO(date = new Date()) {
    return date.toISOString();
  }

  function persistActiveMessages(newMessages: Message[]) {
    setHistory((prev) => {
      const next = [...prev];
      if (!next[activeIndex]) next[activeIndex] = { title: `Chat ${activeIndex + 1}`, messages: [], createdAt: new Date().toISOString() };
      next[activeIndex] = { ...next[activeIndex], messages: newMessages };
      return next;
    });
  }

  function resumeChatFromHistory(index: number) {
    setActiveIndex(index);
    setMessages(history[index]?.messages ?? []);
  }

  function createNewChat(title = "New Chat") {
    const newChat: ChatHistory = { title, messages: [], createdAt: new Date().toISOString() };
    setHistory((prev) => [newChat, ...prev]);
    setActiveIndex(0);
    setMessages([]);
    // save happens in effect
  }

  function renameChat(index: number) {
    const newName = prompt("Enter chat title:", history[index]?.title ?? `Chat ${index + 1}`);
    if (!newName) return;
    setHistory((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], title: newName };
      return next;
    });
  }

  function deleteChat(index: number) {
    if (!confirm("Delete this chat?")) return;
    setHistory((prev) => {
      const next = prev.filter((_, i) => i !== index);
      const newActive = Math.max(0, Math.min(next.length - 1, activeIndex === index ? 0 : activeIndex));
      setActiveIndex(newActive);
      setMessages(next[newActive]?.messages ?? []);
      return next;
    });
  }

  /* ------------------------- Sending flow ------------------------- */

  async function handleSend() {
    const content = input.trim();
    if (!content) return;
    // Build next messages array locally
    const userMsg: Message = { role: "user", content, time: formatTimeISO() };
    const next = [...messages, userMsg];

    setMessages(next);
    persistActiveMessages(next);
    setInput("");
    if (showIntro) setShowIntro(false);

    // show typing indicator and call API
    setIsTyping(true);

    try {
      // Sample API call to your backend route /api/chat which should forward to llama3.latest
      // NOTE: adapt this route to match your backend structure.
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      const data = await res.json().catch(() => ({}));
      const replyText = data?.reply ?? data?.error ?? "Sorry — no response from server.";

      const botMsg: Message = { role: "bot", content: replyText, time: formatTimeISO() };
      const afterBot = [...next, botMsg];

      setMessages(afterBot);
      persistActiveMessages(afterBot);
    } catch (err) {
      const botMsg: Message = { role: "bot", content: "Network error: could not contact the server.", time: formatTimeISO() };
      const afterBot = [...next, botMsg];
      setMessages(afterBot);
      persistActiveMessages(afterBot);
    } finally {
      setIsTyping(false);
      setTimeout(scrollToBottom, 100);
    }
  }

  /* -------------------- Prev / Next navigation -------------------- */

  function goPrevChat() {
    if (history.length === 0) return;
    const idx = Math.max(0, activeIndex - 1);
    setActiveIndex(idx);
    setMessages(history[idx]?.messages ?? []);
  }
  function goNextChat() {
    if (history.length === 0) return;
    const idx = Math.min(history.length - 1, activeIndex + 1);
    setActiveIndex(idx);
    setMessages(history[idx]?.messages ?? []);
  }

  /* --------------------- Textarea helpers --------------------- */

  function autoResize() {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 220)}px`;
  }
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    autoResize();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /* -------------------- Scroll / UI effects -------------------- */

  useEffect(() => {
    if (!chatBodyRef.current) return;
    // scroll to bottom when messages update
    chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    const container = chatBodyRef.current;
    if (!container) return;
    const onScroll = () => {
      setShowScrollBtn(container.scrollTop < container.scrollHeight - 500);
    };
    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToBottom() {
    if (!chatBodyRef.current) return;
    chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
  }

  /* -------------------- Quick symptom suggestions -------------------- */

  const quickSuggestions = [
    "Headache for 2 days",
    "High fever and chills",
    "Stomach pain after meals",
    "Sore throat and cough",
    "Dizziness and nausea",
  ];

  function applyQuickSuggestion(text: string, sendImmediately = false) {
    setInput(text);
    setTimeout(() => {
      autoResize();
      if (sendImmediately) handleSend();
    }, 10);
  }

  /* -------------------- small UI helpers -------------------- */

  const activeTitle = history[activeIndex]?.title ?? "AI Health Assistant";

  /* -------------------- Render -------------------- */
  return (
    <div className={`flex h-screen w-full relative overflow-hidden ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-black"}`}>
      {/* -------------------- Intro Poster -------------------- */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center px-6 text-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to HealthBot AI"
          >
            <BackgroundDots count={28} />

            <motion.div initial={{ scale: 0.98 }} animate={{ scale: 1 }} transition={{ delay: 0.05 }}>
              <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 drop-shadow-lg">
                Welcome to <span className="text-yellow-300">HealthBot AI</span>
              </h1>

              <p className="text-lg max-w-2xl mx-auto mb-6 opacity-95">
                Quick symptom checking & guidance. Not a replacement for professional medical help — always consult a doctor for diagnosis and treatment.
              </p>

              <div className="flex gap-3 justify-center">
                <motion.button
                  onClick={() => setShowIntro(false)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 bg-white text-indigo-700 font-semibold rounded-xl shadow-lg hover:bg-gray-100 transition"
                >
                  Start Chat
                </motion.button>

                <motion.button
                  onClick={() => {
                    createNewChat("Quick Check");
                    setShowIntro(false);
                    // optionally prefill with a sample
                    setTimeout(() => applyQuickSuggestion("I have a fever and headache", true), 200);
                  }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 bg-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:bg-indigo-800 transition"
                >
                  Start Quick Check
                </motion.button>
              </div>

              <div className="mt-6 text-xs opacity-90 max-w-2xl mx-auto">
                <strong>Disclaimer:</strong> This assistant provides general health information only.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -------------------- Sidebar -------------------- */}
      <AnimatePresence>
        {sidebarOpen && !showIntro && (
          <>
            {/* Mobile overlay */}
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 z-40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />

            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.28 }}
              className="fixed md:static z-50 h-full w-72 flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-2xl"
              aria-label="Chat sidebar"
            >
              <header className="px-4 py-3 flex items-center justify-between bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Icon icon="medical-icon:i-health-services" className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">HealthBot AI</h3>
                    <p className="text-xs opacity-80">Symptom checker</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button title="New chat" onClick={() => createNewChat()} className="p-1 rounded hover:bg-white/10">
                    <Icon icon="mdi:plus" className="h-5 w-5" />
                  </button>
                  <button title="Close sidebar" onClick={() => setSidebarOpen(false)} className="p-1 rounded hover:bg-white/10">
                    <Icon icon="mdi:close" className="h-5 w-5" />
                  </button>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto px-3 py-4">
                <div className="mb-3 text-xs font-medium text-gray-600 dark:text-gray-300">Chat History</div>

                <div className="space-y-2">
                  {history.length === 0 && <div className="text-xs text-gray-500">No chats yet — create one above.</div>}

                  {history.map((chat, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          resumeChatFromHistory(idx);
                          setSidebarOpen(false);
                        }}
                        className={`flex-1 text-left truncate px-3 py-2 rounded-md transition ${
                          activeIndex === idx
                            ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300"
                            : "hover:bg-gray-100 dark:hover:bg-gray-700"
                        }`}
                        title={chat.title}
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate">{chat.title}</span>
                          <span className="text-xs opacity-60 ml-2">{chat.messages.length}</span>
                        </div>
                      </button>

                      <div className="flex flex-col gap-1">
                        <button title="Rename" onClick={() => renameChat(idx)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                          <Icon icon="mdi:pencil" className="h-4 w-4" />
                        </button>
                        <button title="Delete" onClick={() => deleteChat(idx)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-700">
                          <Icon icon="mdi:delete" className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t pt-3">
                  <div className="text-xs text-gray-600 dark:text-gray-300 mb-2">Quick actions</div>
                  <div className="grid gap-2">
                    <button
                      onClick={() => {
                        const text = messages.map((m) => `${m.role}: ${m.content}`).join("\n\n");
                        if (navigator.clipboard) navigator.clipboard.writeText(text);
                        alert("Copied current chat to clipboard.");
                      }}
                      className="px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:brightness-95 text-sm"
                    >
                      Copy current chat
                    </button>
                    <button
                      onClick={() => {
                        // export chat as JSON file
                        const dataStr = JSON.stringify(history[activeIndex] ?? { title: "chat", messages: [] }, null, 2);
                        const blob = new Blob([dataStr], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `${(history[activeIndex]?.title || "chat").replace(/\s+/g, "_")}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:brightness-95 text-sm"
                    >
                      Export chat
                    </button>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar toggle button for mobile */}
      {!sidebarOpen && !showIntro && (
        <motion.button
          onClick={() => setSidebarOpen(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed top-4 left-4 z-40 bg-indigo-600 text-white p-3 rounded-full shadow-lg hover:bg-indigo-700"
          aria-label="Open menu"
        >
          <Icon icon="mdi:menu" className="h-5 w-5" />
        </motion.button>
      )}

      {/* -------------------- Main area -------------------- */}
      <main className={`flex-1 flex flex-col transition-all ${showIntro ? "blur-sm pointer-events-none" : ""}`} aria-live="polite">
        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 h-16 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-white/20 flex items-center justify-center">
              <Icon icon="mdi:robot" className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-semibold">{activeTitle}</div>
              <div className="text-xs opacity-80">Online • Ready to help</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={goPrevChat} disabled={activeIndex <= 0} className="p-2 rounded hover:bg-white/20 disabled:opacity-40" title="Previous conversation">
              <Icon icon="mdi:chevron-left" className="h-5 w-5" />
            </button>
            <button onClick={goNextChat} disabled={activeIndex >= history.length - 1} className="p-2 rounded hover:bg-white/20 disabled:opacity-40" title="Next conversation">
              <Icon icon="mdi:chevron-right" className="h-5 w-5" />
            </button>

            <motion.button whileTap={{ rotate: 180 }} onClick={() => setDarkMode((d) => !d)} className="p-2 rounded hover:bg-white/20" title="Toggle theme" aria-label="Toggle theme">
              <Icon icon={darkMode ? "mdi:weather-sunny" : "mdi:weather-night"} className="h-5 w-5" />
            </motion.button>
          </div>
        </header>

        {/* Disclaimer banner */}
        <div className="px-4 sm:px-6 py-2 border-b border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
          <div className="max-w-4xl mx-auto text-xs text-gray-700 dark:text-gray-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Icon icon="mdi:alert-circle" className="h-4 w-4 text-amber-600" />
              <span>
                AI suggestions are educational only — not a substitute for professional medical advice.
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs opacity-80">
              <span>Model: llama3.latest</span>
            </div>
          </div>
        </div>

        {/* Quick suggestions row */}
        <div className="px-4 sm:px-6 py-3 border-b border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
          <div className="max-w-4xl mx-auto flex gap-2 items-center overflow-x-auto">
            <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mr-2">Quick suggestions:</div>
            {quickSuggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => applyQuickSuggestion(s, true)}
                className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 hover:brightness-95 transition whitespace-nowrap"
                title={`Use suggestion: ${s}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Messages area */}
        <div ref={chatBodyRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800" role="log" aria-live="polite">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="flex items-start gap-3 max-w-2xl">
                  {msg.role === "bot" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500">
                      <Icon icon="mdi:robot" className="h-4 w-4 text-white" />
                    </div>
                  )}

                  <div className={`border rounded-2xl px-4 py-3 shadow backdrop-blur-sm ${msg.role === "user" ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white" : darkMode ? "bg-gray-700 text-gray-100" : "bg-white text-black"}`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    <div className="text-[10px] opacity-60 mt-1 text-right">{msg.time ? new Date(msg.time).toLocaleString() : ""}</div>
                  </div>

                  {msg.role === "user" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                      <Icon icon="mdi:account" className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="flex justify-start">
              <div className="flex items-center gap-3 max-w-2xl">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500">
                  <Icon icon="mdi:robot" className="h-4 w-4 text-white" />
                </div>
                <div className="border rounded-2xl shadow px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-100">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150" />
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-300" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* scroll to bottom button */}
        {showScrollBtn && (
          <motion.button onClick={scrollToBottom} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed bottom-28 right-6 bg-indigo-600 text-white p-3 rounded-full shadow-lg hover:bg-indigo-700" title="Go to latest messages">
            <Icon icon="mdi:arrow-down" className="h-5 w-5" />
          </motion.button>
        )}

        {/* Input area */}
        {!showIntro && (
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 shadow-lg">
            <div className="flex items-end gap-3 max-w-4xl mx-auto">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe your symptoms in detail..."
                  className={`w-full min-h-[64px] max-h-48 resize-none border rounded-lg px-3 py-2 pr-12 text-sm ${darkMode ? "bg-gray-800 text-gray-100" : "bg-gray-50 text-black"} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400 outline-none transition`}
                  disabled={isTyping}
                  aria-label="Message input"
                />

                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleSend}
                  disabled={isTyping || !input.trim()}
                  className="absolute right-2 bottom-2 h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white shadow hover:bg-indigo-600 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Icon icon="mdi:send" className="h-5 w-5" />
                </motion.button>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <button onClick={() => applyQuickSuggestion("I have chest pain", true)} className="px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-sm hover:brightness-95">
                  Example: chest pain
                </button>
                <button
                  onClick={() => {
                    // clear current chat
                    if (!confirm("Clear current chat messages?")) return;
                    setMessages([]);
                    persistActiveMessages([]);
                  }}
                  className="px-3 py-2 rounded bg-red-50 text-sm text-red-600 hover:bg-red-100"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
