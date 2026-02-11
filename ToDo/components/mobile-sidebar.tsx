"use client"

import { ReactiveAvatar } from "@/components/reactive-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Sparkles, Code, Palette, Zap } from "lucide-react"

interface MobileSidebarProps {
  isOpen: boolean
  onClose: () => void
  onSuggestionClick: (suggestion: string) => void
  messages: any[]
  isLoading: boolean
}

export function MobileSidebar({ isOpen, onClose, onSuggestionClick, messages, isLoading }: MobileSidebarProps) {
  const quickActions = [
    { icon: Sparkles, text: "Explain quantum computing", prompt: "Explain quantum computing in simple terms" },
    { icon: Code, text: "Help me code", prompt: "Help me write better code" },
    { icon: Palette, text: "Creative writing", prompt: "Write a creative short story" },
    { icon: Zap, text: "Quick facts", prompt: "Tell me an interesting fact" },
  ]

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden animate-in fade-in-0"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed top-0 right-0 h-full w-80 max-w-[85vw] glass-intense border-l border-border/50 z-50 md:hidden animate-in slide-in-from-right-0 duration-300">
        <div className="p-6 h-full overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-serif font-semibold text-primary">Control Panel</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="hover:glow-primary/30 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* AI Status */}
            <Card className="glass p-4">
              <h3 className="font-serif font-semibold mb-3 text-primary flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                AI Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse glow-secondary/30"></div>
                  <span className="text-sm font-sans">Ollama Connected</span>
                </div>
                <div className="text-xs text-muted-foreground font-mono">Model: llama3.2</div>
                <div className="text-xs text-muted-foreground font-mono">
                  Status: {isLoading ? "Processing" : "Ready"}
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="glass p-4">
              <h3 className="font-serif font-semibold mb-3 text-secondary">Quick Actions</h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full glass hover:glow-secondary/50 transition-all duration-300 bg-transparent border-border/30 hover:border-secondary/50 justify-start gap-2"
                    onClick={() => {
                      onSuggestionClick(action.prompt)
                      onClose()
                    }}
                  >
                    <action.icon className="w-4 h-4" />
                    {action.text}
                  </Button>
                ))}
              </div>
            </Card>

            {/* Session Stats */}
            <Card className="glass p-4">
              <h3 className="font-serif font-semibold mb-3 text-black">Session Stats</h3>
              <div className="text-sm space-y-2 font-mono">
                <div className="flex justify-between">
                  <span>Messages:</span>
                  <span className="text-primary">{messages.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="text-green-400">Active</span>
                </div>
                <div className="flex justify-between">
                  <span>Mode:</span>
                  <span className="text-secondary">Mobile</span>
                </div>
              </div>
            </Card>

            {/* Avatar */}
            <div className="pt-4 border-t border-border/30">
              <div className="text-center">
                <ReactiveAvatar state="idle" size="md" />
                <p className="text-xs text-muted-foreground mt-2 font-sans">Mobile AI Interface</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">Swipe or tap to interact</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
