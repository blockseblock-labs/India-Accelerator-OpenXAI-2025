export const metadata = {
  title: "Multilingual Chatbot",
  description: "Hackathon-ready Multilingual Chatbot with STT + TTS",
};

import "./globals.css";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
