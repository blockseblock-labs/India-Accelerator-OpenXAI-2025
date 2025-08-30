'use client'

import { useState, useEffect } from 'react'
import { Send, Bot, User, Heart, AlertTriangle, Stethoscope, Clock, Download } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  type?: 'symptom' | 'assessment' | 'recommendation' | 'warning'
}

interface Symptom {
  id: string
  name: string
  severity: 'mild' | 'moderate' | 'severe'
  duration: string
}

export default function SymptomChecker() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [symptoms, setSymptoms] = useState<Symptom[]>([])

  useEffect(() => {
    const greetingMessage: Message = {
      role: 'assistant',
      content: `Hello! I'm your AI symptom checker. I'm here to help you understand your symptoms better. 

Please describe your symptoms in detail, including:
• What you're experiencing
• When it started
• How severe it is (mild/moderate/severe)
• Any other relevant details

⚠️ **Important**: I'm not a replacement for professional medical advice. If you're experiencing a medical emergency, please call emergency services immediately.`,
      timestamp: new Date(),
      type: 'assessment'
    }
    setMessages([greetingMessage])
  }, [])

  const sendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/symptom-checker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          symptoms: symptoms,
          messages: messages
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      // Check if response is cached
      const isCached = response.headers.get('X-Cache') === 'HIT'

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader available')

      const assistantMessage: Message = {
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        type: 'assessment'
      }
      
      setMessages(prev => [...prev, assistantMessage])

      const decoder = new TextDecoder()
      let done = false

      while (!done) {
        const { value, done: doneReading } = await reader.read()
        done = doneReading
        
        if (value) {
          const chunk = decoder.decode(value, { stream: true })
          setMessages(prev => {
            const newMessages = [...prev]
            const lastMessage = newMessages[newMessages.length - 1]
            if (lastMessage.role === 'assistant') {
              lastMessage.content += chunk
              // Add cache indicator for cached responses
              if (isCached && !lastMessage.content.includes('(cached)')) {
                lastMessage.content += ' 🔄 (cached response)'
              }
            }
            return newMessages
          })
        }
      }
      
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your message. Please try again or consult with a healthcare professional.',
        timestamp: new Date(),
        type: 'warning'
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const exportConversation = async () => {
    try {
      const response = await fetch('/api/symptom-checker?export=true')
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'symptom-report.json'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error exporting conversation:', error)
      alert('Failed to export conversation. Please try again.')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <main className="min-h-screen medical-gradient">
      <div className="container mx-auto px-4 py-6 h-screen flex flex-col max-w-6xl">
        <div className="text-center text-white mb-6">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <Stethoscope size={40} />
            <h1 className="text-4xl font-bold">AI Symptom Checker</h1>
          </div>
          <p className="text-lg opacity-90">Get insights about your symptoms - Always consult a doctor for serious concerns</p>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-6">
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-lg p-4 flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start space-x-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 bg-medical-secondary rounded-full flex items-center justify-center shrink-0">
                      <Bot size={16} className="text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-medical-primary text-white'
                        : 'bg-medical-secondary text-white'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">{formatTime(message.timestamp)}</p>
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 bg-medical-primary rounded-full flex items-center justify-center shrink-0">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-medical-secondary rounded-full flex items-center justify-center shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-medical-secondary text-white px-4 py-2 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe your symptoms..."
                className="flex-1 bg-white/20 text-white placeholder-white/60 px-4 py-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-white/50"
                rows={2}
                disabled={isLoading}
              />
              <div className="flex space-x-4">
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  className="bg-medical-primary hover:bg-blue-600 disabled:bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
                >
                  <Send size={20} />
                  <span className="hidden sm:inline">Send</span>
                </button>
                <button
                  onClick={exportConversation}
                  disabled={messages.length <= 1}
                  className="bg-medical-accent hover:bg-amber-600 disabled:bg-gray-500 text-white px-4 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
                  title="Export conversation"
                >
                  <Download size={20} />
                  <span className="hidden sm:inline">Export</span>
                </button>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-80 bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <Heart size={20} className="mr-2" />
              Symptom Summary
            </h3>
            
            <div className="space-y-3">
              <div className="bg-white/20 rounded-lg p-3">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <AlertTriangle size={16} className="mr-2 text-medical-warning" />
                  Important Notice
                </h4>
                <p className="text-white/80 text-sm">
                  This tool provides general guidance only. Always consult with a healthcare professional for proper diagnosis and treatment.
                </p>
              </div>
              
              <div className="bg-white/20 rounded-lg p-3">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <Clock size={16} className="mr-2" />
                  Conversation History
                </h4>
                <p className="text-white/80 text-sm">
                  {messages.length} messages • Auto-saved
                </p>
              </div>
              
              <button
                onClick={exportConversation}
                disabled={messages.length <= 1}
                className="w-full bg-medical-accent hover:bg-amber-600 disabled:bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
              >
                <Download size={16} />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
