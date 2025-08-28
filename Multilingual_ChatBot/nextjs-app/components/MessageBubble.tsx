"use client";
import React from "react";

interface Props {
  text: string;
  sender: "user" | "bot";
}

export default function MessageBubble({ text, sender }: Props) {
  return (
    <div className={`my-2 flex ${sender === "user" ? "justify-end" : "justify-start"}`}>
      <div
        className={`px-4 py-2 rounded-xl max-w-xs break-words ${
          sender === "user" ? "bg-indigo-600 text-white" : "bg-gray-200 text-black"
        }`}
      >
        {text}
      </div>
    </div>
  );
}
