"use client"

interface BotNameProps {
  className?: string
}

export function BotName({ className = "" }: BotNameProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-cyan-500/20 to-purple-500/20 rounded-lg blur-sm animate-pulse-glow"></div>
      <div className="relative bg-gradient-to-r from-purple-600/10 via-cyan-600/10 to-purple-600/10 backdrop-blur-sm border border-purple-500/20 rounded-lg px-4 py-2">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent animate-gradient-x">
          ToDo
        </h1>
      </div>
    </div>
  )
}
