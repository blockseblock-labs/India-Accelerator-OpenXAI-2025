"use client"
import { useState } from "react"
import { useChat } from "@/hooks/useChat"
import { ChatWindow } from "@/components/ChatWindow"
import { ChatInput } from "@/components/ChatInput"
import { ReactiveAvatar } from "@/components/reactive-avatar"
import { CommandPalette } from "@/components/command-palette"
import { SmartSuggestions } from "@/components/smart-suggestions"
import { MobileFAB } from "@/components/mobile-fab"
import { MobileSidebar } from "@/components/mobile-sidebar"
import { useTheme } from "@/components/theme-provider"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import { ExportService } from "@/lib/export-service"
import { Button } from "@/components/ui/button"
import { Command, Moon, Sun, Zap, CheckSquare, Calendar, Target } from "lucide-react"
import Quote from "@/components/Quote"
import { WelcomeSection } from "@/components/WelcomeSection"

export default function ChatApp() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const handleSendMessage = async (content: string) => {
    setShowSuggestions(false)
    try {
      await sendMessage(content, (chunk, isComplete) => {
        if (isComplete) {
          setShowSuggestions(true)
        }
      })
    } catch (error) {
      console.error("Failed to send message:", error)
      setShowSuggestions(true)
    }
  }

  const handleClearChat = () => {
    clearMessages()
    setShowSuggestions(true)
  }

  const exportChat = () => {
    if (messages.length === 0) return
    ExportService.exportAsJSON(messages)
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion)
  }

  useKeyboardShortcuts({
    onCommandPalette: () => setCommandPaletteOpen(true),
    onClearChat: handleClearChat,
    onToggleTheme: toggleTheme,
    onExportChat: exportChat,
    onFocusInput: () => {},
  })

  const quickActions = [
    { icon: CheckSquare, text: "Create task list", prompt: "Help me create a task list for my project" },
    { icon: Calendar, text: "Plan my day", prompt: "Help me plan my daily schedule" },
    { icon: Target, text: "Set goals", prompt: "Help me set and track my goals" },
    { icon: Zap, text: "Productivity tips", prompt: "Give me productivity tips to stay focused" },
  ]

  return (
    <div className="min-h-screen flex cyber-grid relative overflow-hidden bg-background">
      <div className="fixed inset-0 pointer-events-none z-0">{/* Removed gradient box */}</div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col w-full md:max-w-[80%] relative z-10">
        {/* Header */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              {/* Clean avatar */}
              <div className="relative">
                <ReactiveAvatar state={isLoading ? "thinking" : "idle"} size="md" />
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                className="todo-glow-hover transition-all duration-200 bg-transparent"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCommandPaletteOpen(true)}
                className="todo-glow-hover transition-all duration-200"
              >
                <Command className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                onClick={handleClearChat}
                className="todo-glow-hover transition-all duration-200 bg-transparent"
              >
                Clear Chat
              </Button>
            </div>
          </div>
        </div>

        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center relative">
            <WelcomeSection />
          </div>
        )}

        {messages.length > 0 && (
          <ChatWindow messages={messages} isLoading={isLoading} onSuggestionClick={handleSuggestionClick} />
        )}

        {/* Smart Suggestions */}
        {showSuggestions && messages.length > 0 && (
          <div className="px-4 md:px-6 pb-2">
            <div className="overflow-x-auto">
              <SmartSuggestions onSuggestionClick={handleSuggestionClick} isVisible={showSuggestions} />
            </div>
          </div>
        )}

        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>

      {/* Sidebar */}
      <div className="hidden md:block w-[20%] border-l border-border bg-card/30 backdrop-blur-sm p-6">
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
              Todo Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-accent rounded-full animate-pulse"></div>
                <span className="text-sm">AI Assistant Ready</span>
              </div>
              <div className="text-xs text-muted-foreground">Model: llama3.2</div>
              <div className="text-xs text-muted-foreground">Status: {isLoading ? "Processing" : "Ready"}</div>
              <div className="text-xs text-muted-foreground">Theme: {theme === "dark" ? "Dark" : "Light"} Mode</div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-foreground">Productivity Tools</h3>
            <div className="flex flex-col gap-2">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full todo-glow-hover justify-start gap-2 min-h-[2.5rem] px-3 py-2 text-left bg-transparent"
                  onClick={() => handleSuggestionClick(action.prompt)}
                >
                  <action.icon className="w-4 h-4 flex-shrink-0 text-primary" />
                  <span className="text-sm truncate whitespace-nowrap">{action.text}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-black">Session Stats</h3>
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span>Messages:</span>
                <span className="text-primary font-medium">{messages.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-accent font-medium">Active</span>
              </div>
              <div className="flex justify-between">
                <span>Mode:</span>
                <span className="text-muted-foreground">Desktop</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="text-center">
              <Quote />
              <p className="text-xs text-muted-foreground mt-2">Stay on track with Todo</p>
              <p className="text-xs text-muted-foreground mt-1">Press ⌘K for commands</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile FAB */}
      <MobileFAB
        onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onExportChat={exportChat}
        sidebarOpen={mobileSidebarOpen}
      />

      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        onSuggestionClick={handleSuggestionClick}
        messages={messages}
        isLoading={isLoading}
      />

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onClearChat={handleClearChat}
        onToggleTheme={toggleTheme}
        onExportChat={exportChat}
        isDarkMode={theme === "dark"}
      />
    </div>
  )
}
