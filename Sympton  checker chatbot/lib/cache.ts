interface CacheEntry {
  response: string;
  timestamp: number;
  model: string;
}

class ResponseCache {
  private cache: Map<string, CacheEntry>;
  private readonly TTL: number = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.cache = new Map();
  }

  getKey(message: string, model: string): string {
    return `${model}:${message.toLowerCase().trim()}`;
  }

  get(message: string, model: string): string | null {
    const key = this.getKey(message, model);
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > this.TTL) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.response;
  }

  set(message: string, model: string, response: string): void {
    const key = this.getKey(message, model);
    this.cache.set(key, {
      response,
      timestamp: Date.now(),
      model
    });
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  // Clean up expired entries (can be called periodically)
  cleanup(): number {
    const now = Date.now();
    let deleted = 0;
    
    // Use Array.from to iterate safely
    const entries = Array.from(this.cache.entries());
    for (const [key, entry] of entries) {
      if (now - entry.timestamp > this.TTL) {
        this.cache.delete(key);
        deleted++;
      }
    }
    
    return deleted;
  }
}

// Global cache instance
export const responseCache = new ResponseCache();

// Common responses that can be cached
export const commonResponses = {
  greeting: "Hello! I'm your AI symptom checker. How can I help you today?",
  emergency: "⚠️ **Medical Emergency**: Please call emergency services immediately or go to the nearest hospital. This is not a replacement for emergency medical care.",
  disclaimer: "⚠️ **Important**: I provide general health information only. Always consult with a healthcare professional for proper diagnosis and treatment."
};

// Pre-cache common responses
responseCache.set('hello', 'vicuna', commonResponses.greeting);
responseCache.set('hi', 'vicuna', commonResponses.greeting);
responseCache.set('emergency', 'llama3', commonResponses.emergency);
responseCache.set('help', 'llama3', commonResponses.disclaimer);
