"use client"
import { TodoLogo } from "./TodoLogo"
import { Card } from "./ui/card"

export function TypingIndicator() {
  return (
    <div className="flex gap-3 md:gap-4 justify-start animate-fade-in">
      <div className="relative">
        <TodoLogo size="sm" showText={false} />
        <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse blur-sm"></div>
      </div>

      <Card className="todo-bubble-bot p-3 md:p-4">
        <div className="flex gap-2 items-center">
          {/* 👇 Replaced ticks with animated dots */}
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce"></span>
            <span className="w-2 h-2 rounded-full bg-accent animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-2 h-2 rounded-full bg-warning animate-bounce [animation-delay:0.4s]"></span>
          </div>

          <span className="text-xs text-muted-foreground ml-3 font-medium">
            ToDo is thinking...
          </span>
        </div>
      </Card>
    </div>
  )
}
