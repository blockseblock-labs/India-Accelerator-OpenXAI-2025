'use client'

import { useRef, useState } from 'react'

export default function FileUpload({ onFileUpload, loading }) {
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState('')

  const handleFiles = (files) => {
    if (files && files[0]) {
      const file = files[0]
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        setFileName(file.name)
        onFileUpload(file)
      } else {
        alert('Please upload a .txt file (WhatsApp chat export)')
      }
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleChange = (e) => {
    e.preventDefault()
    handleFiles(e.target.files)
  }

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          onChange={handleChange}
          disabled={loading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Upload WhatsApp Chat Export
            </h3>
            <p className="text-gray-500 mt-1">
              Drag and drop your .txt file here, or click to browse
            </p>
            {fileName && (
              <p className="text-blue-600 mt-2 font-medium">
                Selected: {fileName}
              </p>
            )}
          </div>
          
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Processing...' : 'Choose File'}
          </button>
        </div>
      </div>
      
      <div className="mt-4 text-sm text-gray-600">
        <p className="font-semibold mb-2">How to export WhatsApp chat:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Open WhatsApp and go to the chat you want to summarize</li>
          <li>Tap on the chat name at the top</li>
          <li>Scroll down and tap "Export Chat"</li>
          <li>Choose "Without Media" and save as .txt file</li>
        </ul>
      </div>
    </div>
  )
}
