import { sessionStorage, getOrCreateSession } from './storage';
import { Symptom } from './validation';

describe('SessionStorage', () => {
  beforeEach(() => {
    // Clear all sessions before each test
    const sessions = (sessionStorage as any).sessions;
    sessions.clear();
  });

  test('should create session correctly', () => {
    const sessionId = sessionStorage.createSession('192.168.1.1', 'test-agent');
    expect(sessionId).toBeDefined();
    expect(typeof sessionId).toBe('string');

    const session = sessionStorage.getSession(sessionId);
    expect(session).toBeDefined();
    expect(session?.id).toBe(sessionId);
    expect(session?.metadata.ipAddress).toBe('192.168.1.1');
    expect(session?.metadata.userAgent).toBe('test-agent');
  });

  test('should return null for expired session', () => {
    const sessionId = sessionStorage.createSession();
    const session = sessionStorage.getSession(sessionId);
    expect(session).toBeDefined();

    // Manually expire the session
    session!.lastActivity = new Date(Date.now() - (25 * 60 * 60 * 1000)); // 25 hours ago

    expect(sessionStorage.getSession(sessionId)).toBeNull();
  });

  test('should add symptom correctly', () => {
    const sessionId = sessionStorage.createSession();
    const symptom: Symptom = {
      id: '1',
      name: 'Headache',
      severity: 'mild',
      duration: '2 hours'
    };

    const result = sessionStorage.addSymptom(sessionId, symptom);
    expect(result).toBe(true);

    const symptoms = sessionStorage.getSymptoms(sessionId);
    expect(symptoms).toHaveLength(1);
    expect(symptoms[0]).toEqual(symptom);
  });

  test('should add message correctly', () => {
    const sessionId = sessionStorage.createSession();
    const message = {
      role: 'user' as const,
      content: 'Hello',
      timestamp: new Date(),
      type: 'symptom' as const
    };

    const result = sessionStorage.addMessage(sessionId, message);
    expect(result).toBe(true);

    const history = sessionStorage.getConversationHistory(sessionId);
    expect(history).toHaveLength(1);
    expect(history[0].content).toBe('Hello');
  });

  test('should update session correctly', () => {
    const sessionId = sessionStorage.createSession();
    const symptom: Symptom = {
      id: '1',
      name: 'Headache',
      severity: 'mild',
      duration: '2 hours'
    };
    const updates = {
      symptoms: [symptom]
    };

    const result = sessionStorage.updateSession(sessionId, updates);
    expect(result).toBe(true);

    const session = sessionStorage.getSession(sessionId);
    expect(session?.symptoms).toHaveLength(1);
  });

  test('should export session data correctly', () => {
    const sessionId = sessionStorage.createSession();
    const symptom: Symptom = {
      id: '1',
      name: 'Headache',
      severity: 'mild',
      duration: '2 hours'
    };

    sessionStorage.addSymptom(sessionId, symptom);

    const exportData = sessionStorage.exportSessionData(sessionId);
    expect(exportData).toBeDefined();
    expect(exportData).toContain('Headache');
    expect(exportData).toContain('mild');
  });

  test('should return empty array for non-existent session', () => {
    expect(sessionStorage.getSymptoms('nonexistent')).toEqual([]);
    expect(sessionStorage.getConversationHistory('nonexistent')).toEqual([]);
  });

  test('getOrCreateSession should return existing session', () => {
    const sessionId = sessionStorage.createSession();
    const session = getOrCreateSession(sessionId);
    expect(session.id).toBe(sessionId);
  });

  test('getOrCreateSession should create new session if none exists', () => {
    const session = getOrCreateSession();
    expect(session).toBeDefined();
    expect(session.id).toBeDefined();
  });
});
