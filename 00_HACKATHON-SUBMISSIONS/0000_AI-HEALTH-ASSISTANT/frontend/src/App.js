// App.jsx
import React, { useState, useEffect, useRef } from "react";
import { Stethoscope, Send } from "lucide-react";

const questions = [
  "👋 Hello! I’m your AI Health Assistant. What is your name?",
  "📅 How old are you?",
  "⚧ What is your gender?",
  "🤒 What symptoms are you experiencing?",
];

function App() {
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    symptoms: "",
    language: navigator.language || "en-US",
  });

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  useEffect(() => {
    setChat([{ sender: "bot", text: questions[0] }]);
  }, []);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMsg = { sender: "user", text: message };
    setChat((prev) => [...prev, userMsg]);

    let updatedForm = { ...formData };
    if (step === 0) updatedForm.name = message;
    if (step === 1) updatedForm.age = message;
    if (step === 2) updatedForm.gender = message;
    if (step === 3) updatedForm.symptoms = message;
    setFormData(updatedForm);

    let botReply = "";

    if (step < questions.length - 1) {
      botReply = questions[step + 1];
      setStep(step + 1);
    } else {
      try {
        const res = await fetch("http://localhost:5000/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: updatedForm.name,
            age: updatedForm.age,
            gender: updatedForm.gender,
            message: updatedForm.symptoms,
            language: updatedForm.language,
          }),
        });
        const data = await res.json();
        botReply = data.reply; // display advice
      } catch (err) {
        console.error("Server error:", err);
        botReply = "⚠️ Sorry, the server is not responding.";
      }
    }

    setChat((prev) => [...prev, { sender: "bot", text: botReply }]);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 via-white to-blue-50 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
        <div className="bg-green-500 text-white py-3 px-4 flex items-center gap-2">
          <Stethoscope size={22} />
          <h1 className="text-lg font-semibold">AI Health Assistant</h1>
        </div>

        <div className="flex-1 h-[34rem] overflow-y-auto px-4 py-4 bg-gray-50">
          {chat.map((msg, idx) => (
            <div
              key={idx}
              className={`flex mb-3 ${
                msg.sender === "bot" ? "justify-start" : "justify-end"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-[75%] text-sm leading-relaxed shadow ${
                  msg.sender === "bot"
                    ? "bg-white text-gray-800 border border-gray-200"
                    : "bg-green-500 text-white"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="p-3 bg-gray-100 border-t flex items-center">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
          />
          <button
            onClick={handleSend}
            className="ml-2 bg-green-500 hover:bg-green-600 text-white p-3 rounded-full"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
