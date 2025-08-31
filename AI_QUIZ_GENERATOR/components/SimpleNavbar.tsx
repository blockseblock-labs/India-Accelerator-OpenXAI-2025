'use client'

import { useState, useEffect } from 'react'
import { Sun, Moon, ArrowLeft } from 'lucide-react'

interface SimpleNavbarProps {
  showBackButton?: boolean
  onBackClick?: () => void
  title?: string
}

export default function SimpleNavbar({ showBackButton = false, onBackClick, title }: SimpleNavbarProps) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check for saved theme preference or default to dark mode
    const savedTheme = localStorage.getItem('theme')
    
    if (savedTheme === 'light') {
      setIsDark(false)
      document.documentElement.setAttribute('data-theme', 'light')
    } else {
      // Default to dark mode
      setIsDark(true)
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    
    if (newTheme) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.setAttribute('data-theme', 'light')
      localStorage.setItem('theme', 'light')
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-30 p-3">
      <div className="glass-card flex justify-between items-center p-3 mx-2">
        {/* Left side - Back button or title */}
        <div className="flex items-center gap-3">
          {showBackButton && (
            <button
              onClick={onBackClick}
              className="btn btn-outline p-2 rounded-full w-10 h-10 flex items-center justify-center"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {title && (
            <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
          )}
        </div>
        
        {/* Right side - Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="btn btn-outline p-2 rounded-full w-12 h-12 flex items-center justify-center"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>
      </div>
    </nav>
  )
}
