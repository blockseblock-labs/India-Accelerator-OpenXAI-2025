"use client"
import { Bot } from "lucide-react"

interface ReactiveAvatarProps {
  state: "idle" | "thinking" | "responding"
  size?: "sm" | "md" | "lg"
}

export function ReactiveAvatar({ state, size = "md" }: ReactiveAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  }

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  }

  const stateClasses = {
    idle: "avatar-idle bg-gradient-to-r from-secondary to-primary",
    thinking: "avatar-thinking bg-gradient-to-r from-primary to-secondary",
    responding: "avatar-responding bg-gradient-to-r from-secondary to-accent",
  }

  return (
    <div
      className={`
      ${sizeClasses[size]} 
      ${stateClasses[state]}
      rounded-full 
      flex items-center justify-center 
      flex-shrink-0
      transition-all duration-300
    `}
    >
      <Bot className={`${iconSizes[size]} text-white`} />
    </div>
  )
}
