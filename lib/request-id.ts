/**
 * Generate unique request ID for tracking
 */
export function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Get request ID from headers or generate new one
 */
export function getRequestId(headers: Headers): string {
  return headers.get('x-request-id') || generateRequestId()
}
