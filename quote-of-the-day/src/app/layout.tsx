import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quote of the Day",
  description: "Mood-based quote generator with saved quotes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        {children}
      </body>
    </html>
  );
}
