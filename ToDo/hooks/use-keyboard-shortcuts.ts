"use client"

import { useEffect } from "react"

interface KeyboardShortcuts {
  onCommandPalette: () => void
  onClearChat: () => void
  onToggleTheme: () => void
  onExportChat: () => void
  onFocusInput: () => void
}

export function useKeyboardShortcuts({
  onCommandPalette,
  onClearChat,
  onToggleTheme,
  onExportChat,
  onFocusInput,
}: KeyboardShortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key, metaKey, ctrlKey, shiftKey } = event
      const isModifierPressed = metaKey || ctrlKey

      // Command Palette: Cmd/Ctrl + K
      if (isModifierPressed && key === "k") {
        event.preventDefault()
        onCommandPalette()
        return
      }

      // Clear Chat: Cmd/Ctrl + Shift + C
      if (isModifierPressed && shiftKey && key === "C") {
        event.preventDefault()
        onClearChat()
        return
      }

      // Toggle Theme: Cmd/Ctrl + T
      if (isModifierPressed && key === "t") {
        event.preventDefault()
        onToggleTheme()
        return
      }

      // Export Chat: Cmd/Ctrl + E
      if (isModifierPressed && key === "e") {
        event.preventDefault()
        onExportChat()
        return
      }

      // Focus Input: Cmd/Ctrl + I
      if (isModifierPressed && key === "i") {
        event.preventDefault()
        onFocusInput()
        return
      }

      // Escape to close modals/focus input
      if (key === "Escape") {
        const input = document.querySelector('input[placeholder*="message"]') as HTMLInputElement
        if (input && document.activeElement !== input) {
          input.focus()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onCommandPalette, onClearChat, onToggleTheme, onExportChat, onFocusInput])
}
