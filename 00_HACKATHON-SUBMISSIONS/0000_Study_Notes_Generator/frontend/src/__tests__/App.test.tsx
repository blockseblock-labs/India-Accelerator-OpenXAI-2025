import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import App from '../App'

// Mock the API module
vi.mock('../utils/api', () => ({
  uploadFile: vi.fn(),
  getStatus: vi.fn(),
  getResult: vi.fn(),
  regenerateNotes: vi.fn(),
}))

describe('App', () => {
  it('renders without crashing', () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )
    
    // Check if the main header is rendered
    expect(screen.getByText('Study Notes Generator')).toBeInTheDocument()
    
    // Check if navigation links are present
    expect(screen.getByText('Upload')).toBeInTheDocument()
    expect(screen.getByText('Notes')).toBeInTheDocument()
  })

  it('shows upload page by default', () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )
    
    // Check if upload page content is visible
    expect(screen.getByText('Upload PDF Document')).toBeInTheDocument()
    expect(screen.getByText('Upload a PDF file to generate structured study notes')).toBeInTheDocument()
  })
})
