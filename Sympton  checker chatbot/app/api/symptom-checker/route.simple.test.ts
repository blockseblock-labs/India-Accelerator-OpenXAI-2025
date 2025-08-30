import { NextRequest } from 'next/server'
import { POST, GET } from './route'
import { sessionStorage } from '@/lib/storage'
import { responseCache } from '@/lib/cache'
import { rateLimitMap } from '@/lib/rateLimit'

// Mock the fetch function for Ollama API calls
global.fetch = jest.fn()

interface MockTransformStream {
  readable: ReadableStream
  writable: WritableStream
}

global.TransformStream = class implements MockTransformStream {
  readable = new ReadableStream()
  writable = new WritableStream()
  constructor() {}
}

// Mock TextDecoder with required properties
class MockTextDecoder {
  encoding = 'utf-8'
  fatal = false
  ignoreBOM = false
  decode() { return '' }
}

global.TextDecoder = MockTextDecoder

describe('Symptom Checker API - Simple Tests', () => {
  beforeEach(() => {
    // Clear session storage and cache before each test
    (sessionStorage as any).sessions.clear()
    responseCache.clear()
    ;(fetch as jest.Mock).mockClear()
    
    // Reset rate limiting
    rateLimitMap.clear()
  })

  test('health check endpoint works', async () => {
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

  test('export endpoint returns 404 for invalid session', async () => {
    const req = new NextRequest('http://localhost/api/symptom-checker?export=true', { 
      method: 'GET',
      headers: new Headers({
        'cookie': 'sessionId=invalid-session'
      })
    })

    const res = await GET(req)
    expect(res.status).toBe(404)
  })

  test('returns cached response when available', async () => {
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

  test('handles validation errors correctly', async () => {
    const req = new NextRequest('http://localhost/api/symptom-checker', {
      method: 'POST',
      headers: new Headers({ 'x-forwarded-for': '1.2.3.4' }),
      body: JSON.stringify({}) // Missing required message field
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('Message is required')
  })

  test('creates session cookie on successful request', async () => {
    // Mock fetch to return a successful response
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: true,
      body: {
        pipeThrough: () => ({
          getReader: () => ({
            read: () => Promise.resolve({ value: new Uint8Array(), done: true })
          })
        })
      }
    })

    const req = new NextRequest('http://localhost/api/symptom-checker', {
      method: 'POST',
      headers: new Headers({ 'x-forwarded-for': '1.2.3.4' }),
      body: JSON.stringify({ message: 'test message', symptoms: [], messages: [] })
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(res.headers.get('set-cookie')).toMatch(/sessionId=/)
  })
})
