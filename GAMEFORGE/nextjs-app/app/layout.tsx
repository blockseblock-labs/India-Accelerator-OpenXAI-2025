import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Game Jam Template',
  description: 'A template for building amazing games',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
      </head>
      <body className={`${inter.className} bg-gradient-to-b from-gray-800 to-gray-900 text-white`}>
        <header className="p-4 text-center">
          <h1 className="text-4xl font-bold">Welcome to the Game Jam!</h1>
          <p className="text-lg mt-2">Get ready for an amazing gaming experience!</p>
        </header>
        <main className="flex flex-col items-center justify-center min-h-screen">
          {children}
        </main>
        <footer className="p-4 text-center">
          <p className="text-sm">© {new Date().getFullYear()} Game Jam Template. All rights reserved.</p>
        </footer>
      </body>
    </html>
  )
}
