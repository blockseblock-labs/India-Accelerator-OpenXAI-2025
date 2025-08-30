'use client'

import { useState } from 'react'

export default function LearnAI() {
  const [activeTab, setActiveTab] = useState('code-description')
  const [loading, setLoading] = useState(false)

  // --- Code Description ---
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')

  // --- Code Translate ---
  const [translateCode, setTranslateCode] = useState('')
  const [targetLang, setTargetLang] = useState('Python')
  const [translatedOutput, setTranslatedOutput] = useState('')

  // --- Website From Image ---
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [generatedCode, setGeneratedCode] = useState('')

  // --- Handlers ---
  const explainCode = async () => {
    if (!code.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/code-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      })
      const data = await response.json()
      setDescription(data.description || "⚠ No explanation received.")
    } catch (error) {
      console.error('Error describing code:', error)
      setDescription("⚠ Failed to explain code.")
    }
    setLoading(false)
  }

  const translateCodeHandler = async () => {
    if (!translateCode.trim() || !targetLang.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/code-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: translateCode, targetLang })
      })
      const data = await response.json()
      setTranslatedOutput(data.translation || "⚠ No translation received.")
    } catch (error) {
      console.error('Error translating code:', error)
      setTranslatedOutput("⚠ Failed to translate code.")
    }
    setLoading(false)
  }

  const generateWebsiteFromImage = async () => {
    if (!imageFile) return
    setLoading(true)

    const formData = new FormData()
    formData.append('image', imageFile)

    try {
      const response = await fetch('/api/website-from-image', {
        method: 'POST',
        body: formData
      })
      const data = await response.json()
      setGeneratedCode(data.code || "⚠ No code generated.")
    } catch (error) {
      console.error('Error generating website:', error)
      setGeneratedCode("⚠ Failed to generate website.")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 text-white">
      <div className="container mx-auto px-4 py-10">
        
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-extrabold mb-2 drop-shadow-lg"> Codec-AI</h1>
          <p className="text-lg opacity-90">AI-Powered Coding Tool</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-10">
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-2 flex space-x-3">
            {[
              { id: 'code-description', label: '💻 Code Explainer' },
              { id: 'code-translate', label: '🌐 Code Translator' },
              { id: 'website-from-image', label: '🖼 Website from Image' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-purple-600 shadow-md'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-3xl mx-auto">
          {/* Code Description */}
          {activeTab === 'code-description' && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6">
              <h2 className="text-2xl font-semibold mb-4">💻 Code Explainer</h2>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code here..."
                className="w-full h-40 p-4 rounded-lg bg-white/20 border-0 text-white placeholder-white/70"
              />
              <button
                onClick={explainCode}
                disabled={loading || !code.trim()}
                className="mt-4 w-full py-3 bg-yellow-500 hover:bg-yellow-600 rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? 'Explaining...' : 'Explain Code'}
              </button>
              {description && (
                <div className="mt-6 p-4 bg-black/30 rounded-lg whitespace-pre-wrap">
                  {description}
                </div>
              )}
            </div>
          )}

          {/* Code Translate */}
          {activeTab === 'code-translate' && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6">
              <h2 className="text-2xl font-semibold mb-4 ">🌐 Code Translator</h2>
              <textarea
                value={translateCode}
                onChange={(e) => setTranslateCode(e.target.value)}
                placeholder="Paste your code here..."
                className="w-full h-40 p-4 rounded-lg bg-white/20 border-0 text-white placeholder-white/70"
              />
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="mt-4 w-full p-3 rounded-lg bg-pink-400 text-white"
              >
                <option value="Python">Python</option>
                <option value="JavaScript">JavaScript</option>
                <option value="C++">C++</option>
                <option value="Java">Java</option>

                <option value="Go">Go</option>
                <option value="Rust">Rust</option>
              </select>
              <button
                onClick={translateCodeHandler}
                disabled={loading || !translateCode.trim()}
                className="mt-4 w-full py-3 bg-green-500 hover:bg-green-600 rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? 'Translating...' : 'Translate Code'}
              </button>
              {translatedOutput && (
                <div className="mt-6 p-4 bg-black/30 rounded-lg whitespace-pre-wrap">
                  {translatedOutput}
                </div>
              )}
            </div>
          )}

          {/* Website From Image */}
          {activeTab === 'website-from-image' && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6">
              <h2 className="text-2xl font-semibold mb-4">🖼 Website From Image</h2>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full p-3 rounded-lg bg-white/20 text-white"
              />
              <button
                onClick={generateWebsiteFromImage}
                disabled={loading || !imageFile}
                className="mt-4 w-full py-3 bg-blue-500 hover:bg-blue-600 rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Website Code'}
              </button>
              {generatedCode && (
                <div className="mt-6 p-4 bg-black/30 rounded-lg whitespace-pre-wrap overflow-x-auto">
                  {generatedCode}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}