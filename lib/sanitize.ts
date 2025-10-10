import DOMPurify from 'isomorphic-dompurify'

/**
 * Sanitize HTML content to prevent XSS attacks
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span', 'div'],
    ALLOWED_ATTR: ['href', 'target', 'class']
  })
}

/**
 * Sanitize user input for safe display
 */
export function sanitizeInput(input: string): string {
  if (!input) return ''
  return input.replace(/[<>'"]/g, (char) => {
    const entities: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#x27;',
      '"': '&quot;'
    }
    return entities[char] || char
  })
}

/**
 * Sanitize log messages to prevent log injection
 */
export function sanitizeLog(message: string): string {
  if (!message) return ''
  return message.replace(/[\n\r\t]/g, ' ').substring(0, 1000)
}

/**
 * Sanitize URL to prevent SSRF
 */
export function sanitizeUrl(url: string, allowedHosts: string[] = []): string {
  try {
    const parsed = new URL(url)
    
    // Block localhost and private IPs
    const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1']
    if (blockedHosts.includes(parsed.hostname)) {
      throw new Error('Localhost URLs not allowed')
    }
    
    // Check private IP ranges
    if (/^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(parsed.hostname)) {
      throw new Error('Private IP addresses not allowed')
    }
    
    // If allowlist provided, validate against it
    if (allowedHosts.length > 0 && !allowedHosts.includes(parsed.hostname)) {
      throw new Error('Host not in allowlist')
    }
    
    return parsed.toString()
  } catch (error) {
    throw new Error('Invalid URL')
  }
}

/**
 * Sanitize file path to prevent path traversal
 */
export function sanitizePath(filePath: string): string {
  return filePath.replace(/\.\./g, '').replace(/[\/\\]/g, '_')
}
