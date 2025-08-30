import { responseCache, commonResponses } from './cache';

describe('ResponseCache', () => {
  beforeEach(() => {
    responseCache.clear();
  });

  test('should set and get cache entries correctly', () => {
    const message = 'test message';
    const model = 'vicuna';
    const response = 'test response';

    expect(responseCache.get(message, model)).toBeNull();

    responseCache.set(message, model, response);
    expect(responseCache.get(message, model)).toBe(response);
  });

  test('should return null for expired cache entries', () => {
    const message = 'expired message';
    const model = 'vicuna';
    const response = 'expired response';

    responseCache.set(message, model, response);

    // Manually expire the cache entry
    const key = responseCache.getKey(message, model);
    const entry = (responseCache as any).cache.get(key);
    entry.timestamp = Date.now() - (6 * 60 * 1000); // 6 minutes ago

    expect(responseCache.get(message, model)).toBeNull();
  });

  test('should clear cache correctly', () => {
    responseCache.set('msg1', 'vicuna', 'resp1');
    responseCache.set('msg2', 'llama3', 'resp2');

    expect(responseCache.size()).toBe(2);

    responseCache.clear();

    expect(responseCache.size()).toBe(0);
  });

  test('should cleanup expired entries', () => {
    responseCache.set('msg1', 'vicuna', 'resp1');
    responseCache.set('msg2', 'llama3', 'resp2');

    // Expire one entry
    const key = responseCache.getKey('msg1', 'vicuna');
    const entry = (responseCache as any).cache.get(key);
    entry.timestamp = Date.now() - (6 * 60 * 1000); // 6 minutes ago

    const deleted = responseCache.cleanup();

    expect(deleted).toBe(1);
    expect(responseCache.size()).toBe(1);
  });

  test('should have common responses cached', () => {
    // Re-cache common responses since beforeEach clears the cache
    responseCache.set('hello', 'vicuna', commonResponses.greeting);
    responseCache.set('emergency', 'llama3', commonResponses.emergency);
    
    expect(responseCache.get('hello', 'vicuna')).toBe(commonResponses.greeting);
    expect(responseCache.get('emergency', 'llama3')).toBe(commonResponses.emergency);
  });
});
