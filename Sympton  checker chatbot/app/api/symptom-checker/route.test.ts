import { NextRequest } from 'next/server'
import { POST, GET } from './route'
import { sessionStorage } from '@/lib/storage'
import { responseCache } from '@/lib/cache'
import { rateLimitMap } from '@/lib/rateLimit'

// Mock the fetch function for Ollama API calls
global.fetch = jest.fn()

// Mock TransformStream and related APIs for Jest
class MockTransformStream {
  readable = {
    getReader: () => ({
      read: () => Promise.resolve({ value: new Uint8Array(), done: true })
    })
  }
  writable = {}
  constructor() {}
}

class MockTextDecoder {
  encoding = 'utf-8'
  fatal = false
  ignoreBOM = false
  decode() { return '' }
}

global.TransformStream = MockTransformStream as any
global.TextDecoder = MockTextDecoder as any

describe('Symptom Checker API', () => {
  beforeEach(() => {
    // Clear session storage and cache before each test
    (sessionStorage as any).sessions.clear()
    responseCache.clear()
    ;(fetch as jest.Mock).mockClear()
    
    // Reset rate limiting
    rateLimitMap.clear()
  })

  test('rate limiting blocks excessive requests', async () => {
    const ip = '1.2.3.4'
    const headers = { 'x-forwarded-for': ip }

    // Mock fetch to return a successful response with pipeThrough method
    const mockBody = {
      pipeThrough: jest.fn().mockReturnThis(),
      getReader: () => ({
        read: () => Promise.resolve({ value: new TextEncoder().encode('test response'), done: true })
      })
    }
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: true,
      body: mockBody
    })

    // First 30 requests should succeed
    for (let i = 0; i < 30; i++) {
      const req = new NextRequest('http://localhost/api/symptom-checker', { 
        method: 'POST', 
        headers: new Headers(headers),
        body: JSON.stringify({ message: `hello ${i}` })
      })
      const res = await POST(req)
      expect(res.status).not.toBe(429)
    }

    // Next request should be blocked
    const req = new NextRequest('http://localhost/api/symptom-checker', { 
        method: 'POST', 
        headers: new Headers(headers),
        body: JSON.stringify({ message: 'blocked request' })
      })
      const res = await POST(req)
      expect(res.status).toBe(429)
  })

  test('creates and updates session correctly', async () => {
    // Mock fetch to return a successful response with pipeThrough method
    const mockBody = {
      pipeThrough: jest.fn().mockReturnThis(),
      getReader: () => ({
        read: () => Promise.resolve({ value: new TextEncoder().encode('test response'), done: true })
      })
    }
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: true,
      body: mockBody
    })

    const req = new NextRequest('http://localhost/api/symptom-checker', {
      method: 'POST',
      headers: new Headers({ 'x-forwarded-for': '1.2.3.4' }),
      body: JSON.stringify({ message: 'test', symptoms: [], messages: [] })
    })

    const res = await POST(req)
    expect(res.status).toBe(200)

    // Check session exists
    const cookies = res.headers.get('set-cookie')
    expect(cookies).toMatch(/sessionId=/)
  })

  test('returns cached response if available', async () => {
    const message = 'cached message'
    const model = 'llama3'
    const cachedResponse = 'cached response'
    responseCache.set(message, model, cachedResponse)

    const req = new NextRequest('http://localhost/api/symptom-checker', {
      method: 'POST',
      headers: new Headers({ 'x-forwarded-for': '1.2.3.4' }),
      body: JSON.stringify({ message, symptoms: [], messages: [] })
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    const text = await res.text()
    expect(text).toBe(cachedResponse)
    expect(res.headers.get('X-Cache')).toBe('HIT')
  })

  test('handles export endpoint correctly', async () => {
    // Create a session and add data
    const sessionId = sessionStorage.createSession('1.2.3.4', 'test-agent')
    sessionStorage.addSymptom(sessionId, { id: '1', name: 'Headache', severity: 'mild', duration: '2 hours' })
    sessionStorage.addMessage(sessionId, { role: 'user', content: 'Hello', timestamp: new Date(), type: 'symptom' })

    // Create URL with export parameter
    const url = new URL('http://localhost/api/symptom-checker')
    url.searchParams.set('export', 'true')
    
    const req = new NextRequest(url.toString(), {
      method: 'GET',
      headers: new Headers({
        'cookie': `sessionId=${sessionId}`
      })
    })

    const res = await GET(req)
    expect(res.status).toBe(200)
    const data = await res.text()
    expect(data).toContain('Headache')
    expect(data).toContain('mild')
  })

  test('returns health status on GET without export', async () => {
    const req = new NextRequest('http://localhost/api/symptom-checker', { 
      method: 'GET',
      headers: new Headers()
    })
    const res = await GET(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('healthy')
    expect(json.service).toBe('symptom-checker')
  })

  test('returns 404 for export with invalid session', async () => {
    // Create URL with export parameter
    const url = new URL('http://localhost/api/symptom-checker')
    url.searchParams.set('export', 'true')
    
    const req = new NextRequest(url.toString(), { 
      method: 'GET',
      headers: new Headers({
        'cookie': 'sessionId=invalid-session'
      })
    })

    const res = await GET(req)
    expect(res.status).toBe(404)
  })
})
