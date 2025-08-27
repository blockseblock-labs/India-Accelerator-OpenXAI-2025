import type React from "react";
import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import StarsBackgroundWrapper from "@/components/StarsBackgroundWrapper";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ToDo: AI Assistant",
  description: "A clean, professional AI chatbot interface with modern SaaS design principles",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} antialiased`}>
      <body className="font-sans">
        <ThemeProvider defaultTheme="light" storageKey="saas-chat-theme">
          <StarsBackgroundWrapper />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
