import './globals.css'

export const metadata = {
  title: 'WhatsApp Chat Summarizer',
  description: 'AI-powered WhatsApp chat summarizer using Gemini',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
