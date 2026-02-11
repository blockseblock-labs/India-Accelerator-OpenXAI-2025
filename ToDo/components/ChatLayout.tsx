"use client"

import { ChatWindow } from "./ChatWindow"

export function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden"> 
      {/* LEFT: Chat Area */}
      <div className="flex flex-col flex-1 min-w-0"> 
        {/* Chat messages (scrollable only on this side) */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          <ChatWindow {...(children as any)} />
        </div>

        {/* Input area */}
        <div className="border-t bg-background p-3">
          <div className="flex items-center gap-2">
            <textarea
              className="flex-1 resize-none h-12 px-3 py-2 border rounded-lg focus:outline-none"
              placeholder="Type your message..."
            />
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg">
              Send
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: Todo Status (fixed) */}
      <div className="w-72 border-l bg-white p-4 h-screen sticky top-0">
        <h2 className="text-lg font-semibold mb-2">Todo Status</h2>

        <div className="mt-4 space-y-2">
          <button className="w-full border rounded-lg p-2">Create task list</button>
          <button className="w-full border rounded-lg p-2">Plan my day</button>
          <button className="w-full border rounded-lg p-2">Set goals</button>
          <button className="w-full border rounded-lg p-2">Productivity tips</button>
        </div>

        <div className="absolute bottom-4 left-0 right-0 px-4 text-sm text-gray-600">
          <p>Messages: 8</p>
          <p>Status: Active</p>
          <p>Mode: Desktop</p>
        </div>
      </div>
    </div>
  )
}
