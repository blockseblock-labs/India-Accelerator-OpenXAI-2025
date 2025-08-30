import { sessionStorage } from '@/lib/storage'
import { responseCache } from '@/lib/cache'
import { Symptom } from '@/lib/validation'

describe('Symptom Checker Core Logic', () => {
  beforeEach(() => {
    // Clear session storage and cache before each test
    (sessionStorage as any).sessions.clear()
    responseCache.clear()
  })

  test('session storage creates and retrieves sessions', () => {
    const sessionId = sessionStorage.createSession('1.2.3.4', 'test-agent')
    expect(sessionId).toBeDefined()
    
    const session = sessionStorage.getSession(sessionId)
    expect(session).toBeDefined()
    expect(session?.metadata.ipAddress).toBe('1.2.3.4')
  })

  test('session storage adds and retrieves symptoms', () => {
    const sessionId = sessionStorage.createSession('1.2.3.4', 'test-agent')
    
    const symptom: Symptom = { id: '1', name: 'Headache', severity: 'mild', duration: '2 hours' }
    sessionStorage.addSymptom(sessionId, symptom)
    
    const symptoms = sessionStorage.getSymptoms(sessionId)
    expect(symptoms).toHaveLength(1)
    expect(symptoms[0].name).toBe('Headache')
  })

  test('session storage adds and retrieves messages', () => {
    const sessionId = sessionStorage.createSession('1.2.3.4', 'test-agent')
    
    const message = { role: 'user' as const, content: 'Hello', timestamp: new Date(), type: 'symptom' as const }
    sessionStorage.addMessage(sessionId, message)
    
    const messages = sessionStorage.getConversationHistory(sessionId)
    expect(messages).toHaveLength(1)
    expect(messages[0].content).toBe('Hello')
  })

  test('response cache stores and retrieves responses', () => {
    const message = 'test message'
    const model = 'llama3'
    const response = 'test response'
    
    responseCache.set(message, model, response)
    const cached = responseCache.get(message, model)
    
    expect(cached).toBe(response)
  })

  test('response cache handles different models separately', () => {
    const message = 'test message'
    const response1 = 'response from llama3'
    const response2 = 'response from vicuna'
    
    responseCache.set(message, 'llama3', response1)
    responseCache.set(message, 'vicuna', response2)
    
    expect(responseCache.get(message, 'llama3')).toBe(response1)
    expect(responseCache.get(message, 'vicuna')).toBe(response2)
  })

  test('session storage exports data correctly', () => {
    const sessionId = sessionStorage.createSession('1.2.3.4', 'test-agent')
    
    // Add symptoms and messages
    const symptom: Symptom = { id: '1', name: 'Headache', severity: 'mild', duration: '2 hours' }
    sessionStorage.addSymptom(sessionId, symptom)
    
    const message = { role: 'user' as const, content: 'Hello', timestamp: new Date(), type: 'symptom' as const }
    sessionStorage.addMessage(sessionId, message)
    
    const exported = sessionStorage.exportSessionData(sessionId)
    expect(exported).toBeDefined()
    expect(exported).not.toBe('')
    
    const data = JSON.parse(exported!)
    expect(data.sessionId).toBe(sessionId)
    expect(data.symptoms).toHaveLength(1)
    expect(data.conversation).toHaveLength(1)
  })

  test('session storage returns empty string for invalid session export', () => {
    const exported = sessionStorage.exportSessionData('invalid-session')
    expect(exported).toBe('')
  })
})
