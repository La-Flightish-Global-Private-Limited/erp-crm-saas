import { sanitizeLog } from './sanitize'

/**
 * Safe error response for production
 */
export function getSafeErrorMessage(error: unknown): string {
  if (process.env.NODE_ENV === 'development') {
    return error instanceof Error ? error.message : String(error)
  }
  return 'An error occurred. Please try again.'
}

/**
 * Log error safely
 */
export function logError(context: string, error: unknown, requestId?: string): void {
  const message = error instanceof Error ? error.message : String(error)
  const sanitized = sanitizeLog(message)
  const sanitizedContext = sanitizeLog(context)
  const sanitizedRequestId = requestId ? sanitizeLog(requestId) : ''
  const prefix = sanitizedRequestId ? `[${sanitizedRequestId}]` : ''
  console.error(`${prefix}[${sanitizedContext}]`, sanitized)
}
