import { Symptom } from './validation';

export interface UserSession {
  id: string;
  createdAt: Date;
  lastActivity: Date;
  symptoms: Symptom[];
  conversationHistory: ConversationMessage[];
  metadata: {
    userAgent?: string;
    ipAddress?: string;
    location?: string;
  };
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type?: 'symptom' | 'assessment' | 'recommendation' | 'warning';
}

class SessionStorage {
  private sessions: Map<string, UserSession>;
  private readonly SESSION_TTL: number = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.sessions = new Map();
    this.startCleanupInterval();
  }

  createSession(ipAddress?: string, userAgent?: string): string {
    const sessionId = this.generateSessionId();
    const session: UserSession = {
      id: sessionId,
      createdAt: new Date(),
      lastActivity: new Date(),
      symptoms: [],
      conversationHistory: [],
      metadata: {
        ipAddress,
        userAgent,
      }
    };
    this.sessions.set(sessionId, session);
    return sessionId;
  }

  getSession(sessionId: string): UserSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    // Check if session is expired
    if (Date.now() - session.lastActivity.getTime() > this.SESSION_TTL) {
      this.sessions.delete(sessionId);
      return null;
    }

    // Update last activity
    session.lastActivity = new Date();
    this.sessions.set(sessionId, session);

    return session;
  }

  updateSession(sessionId: string, updates: Partial<UserSession>): boolean {
    const session = this.getSession(sessionId);
    if (!session) return false;

    Object.assign(session, updates);
    session.lastActivity = new Date();
    this.sessions.set(sessionId, session);
    return true;
  }

  addSymptom(sessionId: string, symptom: Symptom): boolean {
    const session = this.getSession(sessionId);
    if (!session) return false;

    session.symptoms.push(symptom);
    session.lastActivity = new Date();
    this.sessions.set(sessionId, session);
    return true;
  }

  addMessage(sessionId: string, message: ConversationMessage): boolean {
    const session = this.getSession(sessionId);
    if (!session) return false;

    session.conversationHistory.push(message);
    session.lastActivity = new Date();
    this.sessions.set(sessionId, session);
    return true;
  }

  getSymptoms(sessionId: string): Symptom[] {
    const session = this.getSession(sessionId);
    return session?.symptoms || [];
  }

  getConversationHistory(sessionId: string): ConversationMessage[] {
    const session = this.getSession(sessionId);
    return session?.conversationHistory || [];
  }

  exportSessionData(sessionId: string): string {
    const session = this.getSession(sessionId);
    if (!session) return '';

    return JSON.stringify({
      sessionId: session.id,
      createdAt: session.createdAt.toISOString(),
      lastActivity: session.lastActivity.toISOString(),
      symptoms: session.symptoms,
      conversation: session.conversationHistory,
      metadata: session.metadata
    }, null, 2);
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private startCleanupInterval(): void {
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 60 * 60 * 1000); // Cleanup every hour
  }

  private cleanupExpiredSessions(): number {
    const now = Date.now();
    let deleted = 0;

    const entries = Array.from(this.sessions.entries());
    for (const [sessionId, session] of entries) {
      if (now - session.lastActivity.getTime() > this.SESSION_TTL) {
        this.sessions.delete(sessionId);
        deleted++;
      }
    }

    return deleted;
  }

  size(): number {
    return this.sessions.size;
  }
}

// Global session storage instance
export const sessionStorage = new SessionStorage();

// Utility function to get or create session
export function getOrCreateSession(sessionId?: string, ipAddress?: string, userAgent?: string): UserSession {
  if (sessionId) {
    const session = sessionStorage.getSession(sessionId);
    if (session) return session;
  }

  const newSessionId = sessionStorage.createSession(ipAddress, userAgent);
  return sessionStorage.getSession(newSessionId)!;
}
