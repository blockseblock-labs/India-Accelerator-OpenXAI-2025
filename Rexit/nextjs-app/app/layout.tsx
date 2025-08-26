import "./globals.css";

export const metadata = {
  title: "Rexit Chatbot",
  description: "An AI-powered chatbot app built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
