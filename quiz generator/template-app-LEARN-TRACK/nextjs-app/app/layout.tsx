import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Learn Track — AI Quiz',
  description: 'Adaptive quiz generator powered by Ollama 3',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-slate-900 dark:to-slate-800 transition-colors">
        <div className="container py-8 flex flex-col min-h-screen">
          
          {/* Header */}
          <header className="flex items-center justify-center gap-3 mb-10">
            <img src="/logo.svg" alt="Logo" className="w-10 h-10 drop-shadow-md" />
            <h1 className="text-3xl font-extrabold text-center text-slate-800 dark:text-slate-100">
              Learn Track — Personalized Quiz
            </h1>
          </header>

          {/* Page Content */}
          <main className="flex-1">{children}</main>

          {/* Footer */}
          <footer className="text-sm text-slate-500 dark:text-slate-400 mt-12 text-center border-t border-slate-200 dark:border-slate-700 pt-4">
            ⚡ Powered by <span className="font-semibold">Ollama 3..</span> — Runs locally, no data leaves your machine.
          </footer>
        </div>
      </body>
    </html>
  );
}
