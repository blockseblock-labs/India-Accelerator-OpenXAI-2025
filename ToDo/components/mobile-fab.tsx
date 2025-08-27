"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X, Command, Sun, Moon, Download } from "lucide-react"
import { useTheme } from "@/components/theme-provider"

interface MobileFABProps {
  onToggleSidebar: () => void
  onOpenCommandPalette: () => void
  onExportChat: () => void
  sidebarOpen: boolean
}

export function MobileFAB({ onToggleSidebar, onOpenCommandPalette, onExportChat, sidebarOpen }: MobileFABProps) {
  const [expanded, setExpanded] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const toggleExpanded = () => {
    setExpanded(!expanded)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 md:hidden">
      {/* Expanded Action Buttons */}
      {expanded && (
        <div className="absolute bottom-16 right-0 flex flex-col gap-3 animate-in slide-in-from-bottom-2">
          <Button
            size="sm"
            onClick={() => {
              onToggleSidebar()
              setExpanded(false)
            }}
            className="glass-intense hover:glow-secondary/50 transition-all duration-300 w-12 h-12 rounded-full"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          <Button
            size="sm"
            onClick={() => {
              onOpenCommandPalette()
              setExpanded(false)
            }}
            className="glass-intense hover:glow-primary/50 transition-all duration-300 w-12 h-12 rounded-full"
          >
            <Command className="w-5 h-5" />
          </Button>

          <Button
            size="sm"
            onClick={() => {
              toggleTheme()
              setExpanded(false)
            }}
            className="glass-intense hover:glow-secondary/50 transition-all duration-300 w-12 h-12 rounded-full"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          <Button
            size="sm"
            onClick={() => {
              onExportChat()
              setExpanded(false)
            }}
            className="glass-intense hover:glow-accent/50 transition-all duration-300 w-12 h-12 rounded-full"
          >
            <Download className="w-5 h-5" />
          </Button>
        </div>
      )}

      {/* Main FAB */}
      <Button
        onClick={toggleExpanded}
        className="bg-gradient-to-r from-primary to-secondary hover:glow-primary transition-all duration-300 w-14 h-14 rounded-full shadow-2xl hover:scale-110 active:scale-95"
      >
        {expanded ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </Button>
    </div>
  )
}
