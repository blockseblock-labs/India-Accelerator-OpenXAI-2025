"use client";
import { Chat } from "../components/Chat";

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gradient-to-r from-indigo-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <Chat />
    </main>
  );
}
