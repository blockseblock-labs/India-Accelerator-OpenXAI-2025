"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Command, Trash2, Moon, Sun, Download, Keyboard, Zap } from "lucide-react"

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onClearChat: () => void
  onToggleTheme: () => void
  onExportChat: () => void
  isDarkMode: boolean
}

export function CommandPalette({
  isOpen,
  onClose,
  onClearChat,
  onToggleTheme,
  onExportChat,
  isDarkMode,
}: CommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState("")

  const commands = [
    {
      id: "clear",
      title: "Clear Chat",
      description: "Remove all messages from current session",
      icon: Trash2,
      action: () => {
        onClearChat()
        onClose()
      },
      shortcut: "⌘ + K, C",
    },
    {
      id: "theme",
      title: isDarkMode ? "Light Mode" : "Dark Mode",
      description: `Switch to ${isDarkMode ? "light" : "dark"} theme`,
      icon: isDarkMode ? Sun : Moon,
      action: () => {
        onToggleTheme()
        onClose()
      },
      shortcut: "⌘ + T",
    },
    {
      id: "export",
      title: "Export Conversation",
      description: "Download chat history as JSON file",
      icon: Download,
      action: () => {
        onExportChat()
        onClose()
      },
      shortcut: "⌘ + E",
    },
    {
      id: "shortcuts",
      title: "Keyboard Shortcuts",
      description: "View all available shortcuts",
      icon: Keyboard,
      action: () => {
        // Could open a shortcuts modal
        onClose()
      },
      shortcut: "⌘ + ?",
    },
    {
      id: "focus",
      title: "Focus Input",
      description: "Jump to message input field",
      icon: Zap,
      action: () => {
        const input = document.querySelector('input[placeholder*="message"]') as HTMLInputElement
        input?.focus()
        onClose()
      },
      shortcut: "⌘ + I",
    },
  ]

  const filteredCommands = commands.filter(
    (command) =>
      command.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  useEffect(() => {
    if (isOpen) {
      setSearchQuery("")
    }
  }, [isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-intense border-border/50 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-primary">
            <Command className="w-5 h-5" />
            Command Palette
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Search commands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass focus:neon-border border-border/30"
            autoFocus
          />

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {filteredCommands.map((command) => (
              <Button
                key={command.id}
                variant="ghost"
                className="w-full justify-start gap-3 p-4 h-auto glass hover:glow-secondary/30 transition-all duration-200"
                onClick={command.action}
              >
                <command.icon className="w-5 h-5 text-secondary" />
                <div className="flex-1 text-left">
                  <div className="font-medium">{command.title}</div>
                  <div className="text-sm text-muted-foreground">{command.description}</div>
                </div>
                <div className="text-xs text-muted-foreground font-mono bg-muted/20 px-2 py-1 rounded">
                  {command.shortcut}
                </div>
              </Button>
            ))}
          </div>

          {filteredCommands.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No commands found for "{searchQuery}"</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
