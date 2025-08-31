import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { RefreshCw, Download, Share2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getStatus, getResult, regenerateNotes } from '../utils/api'

interface Note {
  id: string
  title: string
  content: string
  page: number
}

interface NotesResult {
  id: string
  status: 'processing' | 'completed' | 'failed'
  notes: Note[]
  markdown_content?: string
  createdAt: string
  updatedAt: string
}

// Helper: Split markdown into sections by top-level headings (## or #)
function splitMarkdownSections(markdown: string): { title: string; content: string }[] {
  // Split on ## or #, but keep the delimiter
  const sectionRegex = /(^|\n)(#+ .+)(?=\n#|$)/g
  const matches = [...markdown.matchAll(sectionRegex)]
  if (matches.length === 0) {
    // fallback: treat all as one section
    return [{ title: '', content: markdown }]
  }
  const sections: { title: string; content: string }[] = []
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index!
    const end = i + 1 < matches.length ? matches[i + 1].index! : markdown.length
    const section = markdown.slice(start, end).trim()
    // Extract the first heading as title
    const lines = section.split('\n')
    const titleLine = lines.find(line => /^#+ /.test(line)) || ''
    const content = lines.filter((l, idx) => idx !== lines.indexOf(titleLine)).join('\n').trim()
    sections.push({
      title: titleLine.replace(/^#+ /, ''),
      content,
    })
  }
  return sections
}

export function NotesViewer() {
  const { id } = useParams<{ id: string }>()
  const [result, setResult] = useState<NotesResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState(false)

  useEffect(() => {
    if (id) {
      loadResult()
    }
  }, [id])

  const loadResult = async () => {
    if (!id) return

    try {
      setLoading(true)
      const data = await getResult(id)
      setResult({
        id: data.id,
        status: data.status,
        notes: data.notes,
        markdown_content: data.markdown_content,
        createdAt: data.created_at,
        updatedAt: data.updated_at
      })
    } catch (error) {
      console.error('Failed to load notes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!id) return

    try {
      setRegenerating(true)
      await regenerateNotes(id)
      // Poll for status updates
      const pollInterval = setInterval(async () => {
        try {
          const status = await getStatus(id)
          if (status.status === 'completed') {
            clearInterval(pollInterval)
            await loadResult()
            setRegenerating(false)
          } else if (status.status === 'failed') {
            clearInterval(pollInterval)
            setRegenerating(false)
            alert('Regeneration failed. Please try again.')
          }
        } catch (error) {
          clearInterval(pollInterval)
          setRegenerating(false)
          console.error('Status check failed:', error)
        }
      }, 2000)
    } catch (error) {
      console.error('Regeneration failed:', error)
      setRegenerating(false)
    }
  }

  const handleDownload = () => {
    if (!result?.markdown_content) return

    const blob = new Blob([result.markdown_content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `study-notes-${result?.id || 'notes'}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Study Notes',
        text: 'Check out these study notes!',
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading notes...</p>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Notes not found</p>
        </div>
      </div>
    )
  }

  // Split markdown into sections for card rendering
  const sections = result.markdown_content ? splitMarkdownSections(result.markdown_content) : []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Notes</h1>
          <p className="text-gray-600 mt-2">
            Generated on {new Date(result.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="btn-secondary disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Regenerating...' : 'Regenerate'}
          </button>
          <button onClick={handleDownload} className="btn-secondary">
            <Download className="h-4 w-4 mr-2" />
            Download
          </button>
          <button onClick={handleShare} className="btn-primary">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </button>
        </div>
      </div>

      {result.status === 'processing' && (
        <div className="card text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing your document...</p>
        </div>
      )}

      {result.status === 'failed' && (
        <div className="card text-center">
          <p className="text-red-600">Failed to generate notes. Please try again.</p>
        </div>
      )}

      {result.status === 'completed' && sections.length > 0 && (
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <div key={idx} className="card">
              <div className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700 prose-h1:text-3xl prose-h1:font-bold prose-h1:mb-6 prose-h1:text-primary-700 prose-h2:text-2xl prose-h2:font-bold prose-h2:mb-4 prose-h2:text-primary-600 prose-h3:text-xl prose-h3:font-semibold prose-h3:mb-3 prose-h3:text-gray-800">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {section.title ? `## ${section.title}\n\n${section.content}` : section.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {result.status === 'completed' && sections.length === 0 && (
        <div className="card text-center">
          <p className="text-gray-600">No notes were generated from this document.</p>
        </div>
      )}
    </div>
  )
}
