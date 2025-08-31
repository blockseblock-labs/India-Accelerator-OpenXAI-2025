import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Task Priority Sorter",
  description: "A simple Next.js + Tailwind task app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900 antialiased">
        <div className="max-w-3xl mx-auto p-6">{children}</div>
      </body>
    </html>
  );
}