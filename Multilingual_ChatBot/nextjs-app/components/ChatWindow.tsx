"use client";
import { useState, useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { Github, LogOut } from "lucide-react";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

// TTS helper
function speakText(text: string, lang: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();
  const voice = voices.find(v => v.lang.startsWith(lang)) || voices[0];

  utterance.voice = voice;
  utterance.lang = voice?.lang || lang;

  synth.speak(utterance);
}

// STT helper
async function startSTT(lang: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    if (!("webkitSpeechRecognition" in window)) return reject();
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      resolve(event.results[0][0].transcript);
    };
    recognition.onerror = () => reject();
    recognition.start();
  });
}

type Msg = { text: string; sender: "user" | "bot" };
type HistoryChat = { id: string; title: string; msgs: Msg[] };

export default function ChatWindow() {
  const [isClient, setIsClient] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [showSignUp, setShowSignUp] = useState(false);
  const [username, setUsername] = useState<string>("");
  const [messages, setMessages] = useState<Msg[]>([
    { text: "Hello there! This is a multilingual chatbot. Select a language, click 🎤 to speak, or type below.", sender: "bot" },
  ]);
  const [lang, setLang] = useState("en-US");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryChat[]>([]);
  const [darkMode, setDarkMode] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);

    const savedToken = localStorage.getItem("token");
    if (savedToken) setToken(savedToken);

    const savedHistory = localStorage.getItem("chatHistory");
    const savedDark = localStorage.getItem("darkMode");
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedDark) setDarkMode(savedDark === "true");
  }, []);

  useEffect(() => { if (isClient) localStorage.setItem("chatHistory", JSON.stringify(history)); }, [history, isClient]);
  useEffect(() => { if (isClient) localStorage.setItem("darkMode", darkMode.toString()); }, [darkMode, isClient]);
  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  async function sendMessage(msg: string) {
    if (!msg.trim()) return;
    const userMsg: Msg = { text: msg, sender: "user" };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    try {
      await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(userMsg) });
    } catch (err) { console.error("Failed to save user message:", err); }

    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ message: msg, targetLang: lang }) });
      const data = await res.json();
      const reply = data?.reply ?? "Sorry, I didn't catch that.";
      const botMsg: Msg = { text: reply, sender: "bot" };
      setMessages((m) => [...m, botMsg]);

      // Save bot message
      try { await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(botMsg) }); } 
      catch (err) { console.error("Failed to save bot message:", err); }

      // Speak using the selected language
      speakText(reply, lang);
    } catch {
      const errorMsg: Msg = { text: "Error contacting server.", sender: "bot" };
      setMessages((m) => [...m, errorMsg]);
      try { await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(errorMsg) }); }
      catch (err) { console.error("Failed to save error message:", err); }
    } finally { setLoading(false); }
  }

  async function handleVoice() {
    try {
      const text = await startSTT(lang);
      if (text) await sendMessage(text);
    } catch {
      const errorMsg: Msg = { text: "Speech recognition not available.", sender: "bot" };
      setMessages((m) => [...m, errorMsg]);
    }
  }

  function startNewChat() {
    if (messages.length > 1) setHistory((prev) => [...prev, { id: Date.now().toString(), title: messages[1]?.text || "New Chat", msgs: messages }]);
    setMessages([{ text: "Hello there! This is a multilingual chatbot.", sender: "bot" }]);
  }

  if (!isClient) return null;

  if (!token) {
    return (
      <div className="absolute inset-0 bg-gray-900/80 flex flex-col justify-center items-center z-50">
        {showSignUp ? <SignUp onSuccess={() => setShowSignUp(false)} /> : <SignIn onLogin={(jwt) => { setToken(jwt); localStorage.setItem("token", jwt); }} />}
        <button onClick={() => setShowSignUp(!showSignUp)} className="mt-4 text-blue-500 underline">
          {showSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
        </button>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-full transition-colors duration-300 ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 text-gray-900"}`}>
      <aside className={`w-64 ${darkMode ? "bg-gray-800" : "bg-white"} shadow-lg border-r border-gray-200 dark:border-gray-700 p-4 flex flex-col`}>
        <h2 className="text-lg font-bold mb-4">History</h2>
        <div className="flex-1 overflow-y-auto space-y-2">
          {history.map((h) => (
            <button key={h.id} onClick={() => setMessages(h.msgs)} className={`w-full text-left px-3 py-2 rounded-lg ${darkMode ? "bg-gray-700 hover:bg-gray-600 text-gray-200" : "bg-gray-100 hover:bg-gray-200 text-gray-800"}`}>
              {h.title.slice(0, 20)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <button onClick={startNewChat} className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-3 rounded-lg">➕ New Chat</button>
          <button onClick={() => { setHistory([]); localStorage.removeItem("chatHistory"); }} className="bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded-lg">🗑️ Clear History</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <div className="relative max-w-5xl mx-auto mb-4 mt-4 flex justify-between items-center px-4">
          <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-6 text-center shadow-lg flex-1">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Hello there! 🌏</h1>
            <p className="text-white/90 text-sm md:text-base">
              This is a <span className="font-semibold">Multilingual Chatbot</span>. Speak, type, and get responses in multiple languages! 🤖
            </p>
          </div>
          <div className="flex items-center gap-4 ml-4">
            <span className="text-white font-semibold">{username}</span>
            <button onClick={() => { setToken(null); localStorage.removeItem("token"); }} className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-3 rounded-lg flex items-center gap-1">
              <LogOut size={16} /> Logout
            </button>
            <button onClick={() => setDarkMode(!darkMode)} className="px-3 py-1 rounded-md bg-white/20 text-gray-1200 text-sm hover:bg-white/30">
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 max-w-2xl mx-auto overflow-y-auto w-full">
          {messages.map((m, i) => <MessageBubble key={i} text={m.text} sender={m.sender} />)}
          {loading && <div className="text-sm text-gray-500 animate-pulse px-2">Thinking…</div>}
          <div ref={bottomRef} />
        </div>

        <ChatInput onSend={sendMessage} onVoice={handleVoice} lang={lang} onLangChange={setLang} darkMode={darkMode} />

        <div className={`${darkMode ? "bg-gray-800" : "bg-gray-100"} rounded-3xl p-4 mt-6 text-center shadow-md max-w-5xl mx-auto mb-4`}>
          <p className="text-sm mb-1">🌟 Built with Next.js, OpenAI and Together AI 🌟</p>
          <p className="text-sm mb-2">Developed by <span className="font-bold">Rajan Pandey</span>.</p>
          <p className="text-sm">
            github:{" "}
            <a href="https://github.com/rajan-sarkar" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1 ml-1">
              <Github size={16} /> Rajan-Sarkar
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
