"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";

import happyFace from "./assets/happy.png";
import sadFace from "./assets/sad.png";
import angryFace from "./assets/angry.png";
import excitedFace from "./assets/excited.png";
import surprisedFace from "./assets/surprised.png";
import neutralFace from "./assets/neutral.png";

export default function Home() {
  const [expression, setExpression] = useState(neutralFace);
  const [listening, setListening] = useState(false);
  const [speechBubble, setSpeechBubble] = useState("👋 Hi, press Start and talk to me!");
  const recognitionRef = useRef(null);

  // Setup Speech Recognition
  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
      console.log("Heard:", transcript);
      recognition.stop();

      if (transcript.includes("hello") || transcript.includes("hi") || transcript.includes("happy")) {
        setExpression(happyFace);
        reply("Hi, I am here. How can I help you?");
      } else if (transcript.includes("sad")) {
        setExpression(sadFace);
        reply("Oh, I am sorry to hear that.");
      } else if (transcript.includes("angry")) {
        setExpression(angryFace);
        reply("Grr! I am angry now.");
      } else if (transcript.includes("excited")) {
        setExpression(excitedFace);
        reply("Yay! That sounds amazing!");
      } else if (transcript.includes("surprised")) {
        setExpression(surprisedFace);
        reply("Wow! That’s surprising.");
      } else if (transcript.includes("reset")) {
        setExpression(neutralFace);
        reply("Reset to normal.");
      } else {
        setExpression(neutralFace);
        reply("");
      }
    };

    recognitionRef.current = recognition;
  }, []);

  // Function to speak + update bubble
  const reply = (message) => {
    setSpeechBubble(message);

    const speech = new SpeechSynthesisUtterance(message);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  // Controls
  const startListening = () => {
    if (recognitionRef.current && !listening) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && listening) {
      recognitionRef.current.stop();
    }
  };

  const resetCharacter = () => {
    setExpression(neutralFace);
    setSpeechBubble("👋 Hi, press Start and talk to me!");
    window.speechSynthesis.cancel();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 animate-gradient-x">
      <h1 className="text-4xl font-extrabold mb-8 drop-shadow-lg">
        🎭 Voice Expression Character
      </h1>

      {/* Character + Bubble */}
      <div className="relative p-6 bg-white rounded-2xl shadow-2xl">
        <Image src={expression} alt="Character Expression" width={300} height={300} />

        {/* Bubble */}
        {speechBubble && (
          <div
            className="absolute -top-16 left-1/2 -translate-x-1/2 bg-yellow-300 text-black px-4 py-2 rounded-xl shadow-md max-w-xs text-center"
          >
            {speechBubble}
          </div>
        )}
      </div>

      {/* Status */}
      <p className="mt-6 text-lg font-semibold">
        {listening ? "🎤 Listening..." : "🛑 Stopped"}
      </p>

      {/* Buttons */}
      <div className="mt-6 flex gap-4">
        <button
          onClick={startListening}
          className="px-6 py-2 rounded-xl bg-green-500 hover:bg-green-600 transition shadow-md"
        >
          ▶ Start
        </button>
        <button
          onClick={stopListening}
          className="px-6 py-2 rounded-xl bg-red-500 hover:bg-red-600 transition shadow-md"
        >
          ⏹ Stop
        </button>
        <button
          onClick={resetCharacter}
          className="px-6 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 transition shadow-md"
        >
          🔄 Reset
        </button>
      </div>
    </div>
  );
}