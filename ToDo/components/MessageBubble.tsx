"use client";
import type { ChatMessage } from "@/hooks/useChat";

interface MessageBubbleProps {
  message: ChatMessage;
  isLatest: boolean;
}

function parseTaskContent(content: string) {
  const taskRegex = /^(⭕|✅)\s*(.+?)(?:\s*📅\s*(.+))?$/gim;
  const tasks: Array<{ status: "pending" | "completed"; text: string; deadline?: string }> = [];

  for (const match of content.matchAll(taskRegex)) {
    const [, statusIcon, taskText, deadline] = match;
    tasks.push({
      status: statusIcon === "✅" ? "completed" : "pending",
      text: taskText.trim(),
      deadline: deadline?.trim(),
    });
  }

  const remainingContent = content.replace(taskRegex, "").trim();
  return { tasks, remainingContent };
}

export function MessageBubble({ message, isLatest }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const { tasks, remainingContent } = parseTaskContent(message.content);

  return (
    <div
      className={`flex gap-3 md:gap-4 ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
      aria-live={isLatest ? "polite" : undefined}
    >
      {/* Bot Avatar with Bot Name */}
      {!isUser && (
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shadow-lg">
            <span className="text-xs font-semibold text-secondary-foreground">TD</span>
          </div>
        </div>
      )}

      {/* Bubble */}
      <div
        className={`
          p-3 md:p-4 max-w-[85%] md:max-w-[70%] transition-all duration-200 todo-glow-hover
          ${isUser ? "todo-bubble-user ml-auto" : "todo-bubble-bot"}
        `}
      >
        {tasks.length > 0 && (
          <div className="space-y-2 mb-3">
            {tasks.map((task, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 ${
                  task.status === "completed" ? "todo-task-completed" : "todo-task-pending"
                }`}
              >
                <div className="flex-shrink-0">
                  {task.status === "completed" ? (
                    <div className="w-5 h-5 text-accent todo-checkmark-animate" aria-hidden>
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-muted-foreground" aria-hidden />
                  )}
                </div>

                <span
                  className={`flex-1 todo-task-text ${
                    task.status === "completed" ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {task.text}
                </span>

                {task.deadline && <span className="todo-deadline-badge ml-2">📅 {task.deadline}</span>}
              </div>
            ))}
          </div>
        )}

        {remainingContent && (
          <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{remainingContent}</p>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg">
            <span className="text-xs font-medium text-primary-foreground">SA</span>
          </div>
        </div>
      )}
    </div>
  );
}
