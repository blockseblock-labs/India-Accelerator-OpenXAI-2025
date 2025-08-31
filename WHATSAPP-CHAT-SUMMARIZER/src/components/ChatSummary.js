'use client'

export default function ChatSummary({ summary }) {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      alert('Summary copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  // Function to parse and render markdown-like text
  const renderMarkdown = (text) => {
    return text.split('\n').map((line, index) => {
      const trimmedLine = line.trim()
      
      // Skip empty lines
      if (!trimmedLine) {
        return <br key={index} />
      }

      // Headers (##, ###, etc.)
      if (trimmedLine.startsWith('###')) {
        return (
          <h3 key={index} className="text-lg font-semibold text-gray-800 mt-4 mb-2">
            {trimmedLine.replace(/^###\s*/, '')}
          </h3>
        )
      }
      
      if (trimmedLine.startsWith('##')) {
        return (
          <h2 key={index} className="text-xl font-bold text-gray-900 mt-6 mb-3">
            {trimmedLine.replace(/^##\s*/, '')}
          </h2>
        )
      }

      if (trimmedLine.startsWith('#')) {
        return (
          <h1 key={index} className="text-2xl font-bold text-gray-900 mt-6 mb-4">
            {trimmedLine.replace(/^#\s*/, '')}
          </h1>
        )
      }

      // Bold text with **text**
      if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**') && trimmedLine.includes(':')) {
        const boldText = trimmedLine.replace(/^\*\*(.*)\*\*:?/, '$1')
        return (
          <h4 key={index} className="text-lg font-bold text-gray-800 mt-4 mb-2">
            {boldText}
          </h4>
        )
      }

      // Numbered lists (1., 2., etc.)
      if (/^\d+\.\s/.test(trimmedLine)) {
        const content = trimmedLine.replace(/^\d+\.\s/, '')
        const processedContent = processBoldText(content)
        return (
          <div key={index} className="ml-4 mb-2">
            <span className="font-semibold text-blue-600 mr-2">
              {trimmedLine.match(/^\d+\./)[0]}
            </span>
            <span className="text-gray-800">{processedContent}</span>
          </div>
        )
      }

      // Bullet points (-, *, •)
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ') || trimmedLine.startsWith('• ')) {
        const content = trimmedLine.replace(/^[-*•]\s/, '')
        const processedContent = processBoldText(content)
        return (
          <div key={index} className="flex items-start ml-4 mb-2">
            <span className="text-blue-500 mr-3 mt-1">•</span>
            <span className="text-gray-800 flex-1">{processedContent}</span>
          </div>
        )
      }

      // Regular paragraphs
      const processedContent = processBoldText(trimmedLine)
      return (
        <p key={index} className="mb-3 text-gray-800 leading-relaxed">
          {processedContent}
        </p>
      )
    })
  }

  // Function to process bold text within content
  const processBoldText = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g)
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const boldText = part.slice(2, -2)
        return (
          <strong key={idx} className="font-semibold text-gray-900">
            {boldText}
          </strong>
        )
      }
      return part
    })
  }

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg 
            className="w-6 h-6 mr-2 text-blue-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
            />
          </svg>
          Chat Summary
        </h2>
        <button
          onClick={copyToClipboard}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium shadow-sm"
        >
          <svg 
            className="w-4 h-4 mr-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" 
            />
          </svg>
          Copy Summary
        </button>
      </div>
      
      <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-8 border border-gray-200 shadow-sm">
        <div className="prose max-w-none">
          {renderMarkdown(summary)}
        </div>
      </div>
      
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-500">
          📱 Summary generated using AI • Always verify important details
        </p>
      </div>
    </div>
  )
}
