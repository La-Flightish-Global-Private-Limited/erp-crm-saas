import { useMemo } from 'react'
import { sanitizeHtml } from '@/lib/sanitize'

/**
 * Hook to safely render HTML content with XSS protection
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML safe for rendering
 */
export function useSafeHtml(html: string): string {
  return useMemo(() => sanitizeHtml(html), [html])
}
