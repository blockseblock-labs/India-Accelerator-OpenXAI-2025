import React, { useState } from 'react'
import Editor from './components/Editor'
import axios from 'axios'

export default function App(){
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  const analyze = async (essay) => {
    setLoading(true)
    setAnalysis(null)
    try {
      const resp = await axios.post('http://localhost:4000/api/analyze', { essay })
      setAnalysis(resp.data)
    } catch (e) {
      setAnalysis({ error: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header className="hero">
        <h1>Essay Feedback Tool</h1>
        <p>Grammar, structure & tone suggestions — powered by a local LLaMA model or demo mode.</p>
      </header>
      <main>
        <Editor onAnalyze={analyze} loading={loading} analysis={analysis} />
      </main>
      <footer className="footer">Made with ❤️ — run a local model for full AI-powered feedback.</footer>
    </div>
  )
}
