/**
 * Simple in-memory rate limiter
 */
interface RateLimitRecord {
  count: number
  resetAt: number
  blockedUntil?: number
}

const store = new Map<string, RateLimitRecord>()

export interface RateLimitConfig {
  maxAttempts: number
  windowMs: number
  blockDurationMs?: number
}

/**
 * Check if request should be rate limited
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000, // 15 minutes
    blockDurationMs: 30 * 60 * 1000 // 30 minutes
  }
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const record = store.get(key)

  // Check if blocked
  if (record?.blockedUntil && now < record.blockedUntil) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.blockedUntil
    }
  }

  // Reset if window expired
  if (!record || now > record.resetAt) {
    store.set(key, {
      count: 1,
      resetAt: now + config.windowMs
    })
    return {
      allowed: true,
      remaining: config.maxAttempts - 1,
      resetAt: now + config.windowMs
    }
  }

  // Increment count
  record.count++

  // Block if exceeded
  if (record.count > config.maxAttempts) {
    record.blockedUntil = now + (config.blockDurationMs || config.windowMs)
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.blockedUntil
    }
  }

  return {
    allowed: true,
    remaining: config.maxAttempts - record.count,
    resetAt: record.resetAt
  }
}

/**
 * Clear rate limit for a key
 */
export function clearRateLimit(key: string): void {
  store.delete(key)
}
