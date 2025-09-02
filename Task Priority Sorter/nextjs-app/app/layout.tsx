import "./globals.css";

export const metadata = {
  title: "Realtime Chat",
  description: "Chat with Ollama llama3:latest in Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
