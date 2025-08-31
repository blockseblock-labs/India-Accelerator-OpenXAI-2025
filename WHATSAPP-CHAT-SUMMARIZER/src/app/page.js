'use client'

import { useState } from 'react'
import FileUpload from '../components/FileUpload'
import ChatSummary from '../components/ChatSummary'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Home() {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFileUpload = async (file) => {
    setLoading(true)
    setError('')
    setSummary('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      console.log('Uploading file:', file.name)

      const response = await fetch('/api/summarize', {
        method: 'POST',
        body: formData,
      })

      console.log('Response status:', response.status)
      console.log('Response headers:', response.headers.get('content-type'))

      // Check if response is JSON
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text()
        console.error('Non-JSON response:', textResponse)
        throw new Error('Server returned invalid response format')
      }

      const data = await response.json()
      console.log('Response data:', data)

      if (!response.ok) {
        throw new Error(data.error || 'Failed to summarize chat')
      }

      setSummary(data.summary)
    } catch (err) {
      console.error('Error in handleFileUpload:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen chat-container">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            WhatsApp Chat Summarizer
          </h1>
          <p className="text-xl text-gray-200">
            Upload your WhatsApp chat export and get an AI-powered summary
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-2xl p-8">
            <FileUpload onFileUpload={handleFileUpload} loading={loading} />
            
            {loading && <LoadingSpinner />}
            
            {error && (
              <div className="mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                <h3 className="font-semibold">Error:</h3>
                <p>{error}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm">Show details</summary>
                  <p className="text-xs mt-1 font-mono bg-gray-100 p-2 rounded">
                    Check the browser console for more detailed error information.
                  </p>
                </details>
              </div>
            )}
            
            {summary && <ChatSummary summary={summary} />}
          </div>
        </div>
      </div>
    </main>
  )
}
