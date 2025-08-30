export const rateLimitMap = new Map<string, { count: number; lastRequest: number }>()

export function rateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000')
  const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '30')

  const record = rateLimitMap.get(ip) || { count: 0, lastRequest: now }
  if (now - record.lastRequest > windowMs) {
    record.count = 1
    record.lastRequest = now
    rateLimitMap.set(ip, record)
    return true
  } else {
    if (record.count >= maxRequests) {
      return false
    }
    record.count++
    record.lastRequest = now
    rateLimitMap.set(ip, record)
    return true
  }
}
