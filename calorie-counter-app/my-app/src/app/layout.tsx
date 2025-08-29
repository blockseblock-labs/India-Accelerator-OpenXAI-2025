import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "NutriAI - Calorie Counter & Nutrition Guide",
  description: "Track your meals, get nutrition insights, chat with AI for recipes, and stay updated with health trends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-pink-100 text-gray-800 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow bg-pink-100">{children}</main>
        <footer className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-4">
          <div className="container mx-auto text-center">
            <p>&copy; 2025 NutriAI. All rights reserved.</p>
            <div className="mt-2">
              <a href="#" className="mx-2 hover:underline">Twitter</a>
              <a href="#" className="mx-2 hover:underline">Instagram</a>
              <a href="#" className="mx-2 hover:underline">Contact Us</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}