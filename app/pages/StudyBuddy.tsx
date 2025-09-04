'use client'

import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'

export default function StudyBuddy({ setLocked }: { setLocked: (val: boolean) => void }) {
  const [question, setQuestion] = useState('')
  const [chatHistory, setChatHistory] = useState<{ question: string; answer: string | null }[]>([])
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [lastQuestion, setLastQuestion] = useState<string | null>(null)

  const chatEndRef = useRef<HTMLDivElement | null>(null)

  // 🔒 Lock when session starts
  useEffect(() => {
    setLocked(started)
    return () => setLocked(false)
  }, [started, setLocked])

  const askStudyBuddy = async (regen = false) => {
    if (!regen && !question.trim()) return
    if (!started) setStarted(true)

    const currentQuestion = regen ? lastQuestion : question.trim()
    if (!currentQuestion) return

    if (!regen) {
      setChatHistory((prev) => [...prev, { question: currentQuestion, answer: null }])
      setLastQuestion(currentQuestion)
      setQuestion('')
    } else {
      setChatHistory((prev) => {
        const updated = [...prev]
        const lastIndex = updated.length - 1
        if (lastIndex >= 0) updated[lastIndex] = { ...updated[lastIndex], answer: null }
        return updated
      })
    }

    setLoading(true)
    try {
      const response = await fetch('/api/study-buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQuestion,
          history: chatHistory.filter((c) => c.answer !== null)
        })
      })

      const data = await response.json()
      if (data.answer) {
        setChatHistory((prev) => {
          const updated = [...prev]
          const lastIndex = updated.length - 1
          if (lastIndex >= 0) updated[lastIndex] = { ...updated[lastIndex], answer: data.answer }
          return updated
        })
      }
    } catch (error) {
      console.error('Error asking study buddy:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (loading) return
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, loading])

  const exitChat = () => {
    setChatHistory([])
    setStarted(false)
    setLastQuestion(null)
    setQuestion('')
    setLocked(false)
  }

  return (
    <div className="flex flex-col h-[85vh] w-full rounded-lg overflow-hidden bg-[#1e1f22] border border-gray-700">
      {/* Header */}
      <div className="bg-[#2b2d31] border-b border-gray-700 text-white p-4 font-semibold text-lg flex justify-between items-center">
        <span>Study Buddy 🤖</span>
        <div className="flex space-x-2">
          {lastQuestion && !loading && (
            <button
              onClick={() => askStudyBuddy(true)}
              className="text-sm bg-[#404249] px-3 py-1 rounded hover:bg-[#50535a] transition"
            >
              🔄 Regenerate
            </button>
          )}
          {started && (
            <button
              onClick={exitChat}
              className="text-sm bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
            >
              🚪 Exit
            </button>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm leading-relaxed">
        {!started ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-300 space-y-3">
            <h2 className="text-2xl font-bold">👋 Hi, I’m your Study Buddy</h2>
            <p className="text-gray-400 text-center max-w-lg">
              Ask me anything — I can explain concepts, summarize notes, create examples, and help
              you understand your study material.
            </p>
            <p className="text-gray-500 italic">Start by typing a question below ⬇️</p>
          </div>
        ) : (
          <>
            {chatHistory.map((chat, index) => (
              <div key={index} className="space-y-4">
                {/* User */}
                <div className="flex justify-end">
                  <div className="bg-[#404249] text-white px-4 py-3 rounded-lg max-w-[75%] shadow">
                    {chat.question}
                  </div>
                </div>

                {/* Bot */}
                <div className="flex justify-start">
                  <div className="bg-[#2b2d31] text-gray-200 px-4 py-3 rounded-lg max-w-[75%] shadow prose prose-invert whitespace-pre-line">
                    {chat.answer ? <ReactMarkdown>{chat.answer}</ReactMarkdown> : 'Thinking...'}
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Input Bar → always visible */}
      <div className="p-4 bg-[#2b2d31] border-t border-gray-700 flex space-x-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && askStudyBuddy()}
          placeholder="Message Study Buddy..."
          className="flex-1 p-3 rounded-md bg-[#404249] text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 border border-gray-600"
        />
        <button
          onClick={() => askStudyBuddy()}
          disabled={loading || !question.trim()}
          className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md font-medium disabled:opacity-50"
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  )
}
