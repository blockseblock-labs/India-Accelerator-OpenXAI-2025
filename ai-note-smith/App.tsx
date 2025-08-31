import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { NoteGenerator } from './components/NoteGenerator';

function App() {
  const [theme, setTheme] = useState('light');
  const [isFocusMode, setIsFocusMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme) {
        setTheme(savedTheme);
    } else if (prefersDark) {
        setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 dark:text-slate-200 relative isolate">
      {/* Background Effect */}
      <div 
        className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-slate-950 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] transition-colors duration-300"
        aria-hidden="true"
      />
      <div 
        className="absolute top-0 left-0 -z-10 h-64 w-64 md:h-96 md:w-96 rounded-full bg-gradient-to-tr from-sky-200/50 to-emerald-200/50 dark:from-sky-900/50 dark:to-emerald-900/50 blur-3xl opacity-50 transition-all duration-300"
        aria-hidden="true"
      />

      {!isFocusMode && <Header theme={theme} toggleTheme={toggleTheme} />}
      <main className={`flex-grow transition-all duration-300 ${!isFocusMode ? 'container mx-auto px-4 py-8 md:py-12' : 'px-4 sm:px-6 lg:px-8 py-8 w-full'}`}>
        <NoteGenerator theme={theme} isFocusMode={isFocusMode} setIsFocusMode={setIsFocusMode} />
      </main>
      {!isFocusMode && (
        <footer className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">
          <p>Created with 🩷 and AI.</p>
        </footer>
      )}
    </div>
  );
}

export default App;
