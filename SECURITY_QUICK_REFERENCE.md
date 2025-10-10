# Security Quick Reference Guide

## Common Security Patterns

### 1. Rendering User Content (XSS Prevention)

**❌ NEVER DO THIS:**
```typescript
<div dangerouslySetInnerHTML={{ __html: userContent }} />
```

**✅ ALWAYS DO THIS:**
```typescript
import { useSafeHtml } from '@/hooks/use-safe-html'

function Component({ userContent }: { userContent: string }) {
  const safeHtml = useSafeHtml(userContent)
  return <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
}
```

### 2. Logging Errors (Log Injection Prevention)

**❌ NEVER DO THIS:**
```typescript
console.error('Error:', error)
console.log(`User ${username} failed login`)
```

**✅ ALWAYS DO THIS:**
```typescript
import { sanitizeLog } from '@/lib/sanitize'

console.error('Error:', sanitizeLog(error instanceof Error ? error.message : String(error)))
console.log(`User ${sanitizeLog(username)} failed login`)
```

### 3. Handling URLs (SSRF Prevention)

**❌ NEVER DO THIS:**
```typescript
const response = await fetch(userProvidedUrl)
```

**✅ ALWAYS DO THIS:**
```typescript
import { sanitizeUrl } from '@/lib/sanitize'

const safeUrl = sanitizeUrl(userProvidedUrl, ['api.trusted.com'])
const response = await fetch(safeUrl)
```

### 4. File Paths (Path Traversal Prevention)

**❌ NEVER DO THIS:**
```typescript
const filePath = `/uploads/${userFilename}`
fs.readFile(filePath)
```

**✅ ALWAYS DO THIS:**
```typescript
import { sanitizePath } from '@/lib/sanitize'

const safeFilename = sanitizePath(userFilename)
const filePath = `/uploads/${safeFilename}`
fs.readFile(filePath)
```

### 5. Displaying User Input

**❌ NEVER DO THIS:**
```typescript
<p>{userInput}</p> // If userInput contains HTML
```

**✅ ALWAYS DO THIS:**
```typescript
import { sanitizeInput } from '@/lib/sanitize'

<p>{sanitizeInput(userInput)}</p>
```

## API Route Security Checklist

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { sanitizeLog } from '@/lib/sanitize'

export async function POST(request: NextRequest) {
  try {
    // 1. Validate authentication
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Parse and validate input
    const body = await request.json()
    const validated = schema.parse(body) // Use Zod

    // 3. Sanitize any user content
    const safeContent = sanitizeInput(validated.content)

    // 4. Process request
    const result = await processData(safeContent)

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    // 5. Sanitize error logs
    console.error('[API_ERROR]', sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

## Input Validation with Zod

```typescript
import { z } from 'zod'

const userSchema = z.object({
  email: z.string().email().max(255),
  name: z.string().min(1).max(100),
  age: z.number().int().positive().max(150),
  url: z.string().url().optional(),
  role: z.enum(['admin', 'user', 'vendor'])
})

// In API route
const validated = userSchema.parse(body)
```

## Security Functions Reference

| Function | Purpose | Usage |
|----------|---------|-------|
| `sanitizeHtml()` | Clean HTML for safe rendering | `sanitizeHtml(userHtml)` |
| `sanitizeInput()` | Escape HTML entities | `sanitizeInput(userText)` |
| `sanitizeLog()` | Clean log messages | `sanitizeLog(errorMsg)` |
| `sanitizeUrl()` | Validate URLs | `sanitizeUrl(url, allowlist)` |
| `sanitizePath()` | Clean file paths | `sanitizePath(filename)` |
| `useSafeHtml()` | React hook for HTML | `useSafeHtml(html)` |

## Common Vulnerabilities to Avoid

### 1. SQL Injection
**❌ Bad:**
```typescript
db.query(`SELECT * FROM users WHERE id = ${userId}`)
```

**✅ Good:**
```typescript
db.query('SELECT * FROM users WHERE id = ?', [userId])
```

### 2. Command Injection
**❌ Bad:**
```typescript
exec(`convert ${userFile} output.png`)
```

**✅ Good:**
```typescript
execFile('convert', [userFile, 'output.png'])
```

### 3. NoSQL Injection
**❌ Bad:**
```typescript
db.users.find({ username: req.body.username })
```

**✅ Good:**
```typescript
const username = String(req.body.username)
db.users.find({ username })
```

## Environment Variables

Never expose secrets in code:

**❌ Bad:**
```typescript
const apiKey = 'sk_live_abc123'
```

**✅ Good:**
```typescript
const apiKey = process.env.API_KEY
if (!apiKey) throw new Error('API_KEY not configured')
```

## Rate Limiting Example

```typescript
// lib/rate-limit.ts
const rateLimit = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(ip: string, limit = 100, window = 60000) {
  const now = Date.now()
  const record = rateLimit.get(ip)

  if (!record || now > record.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + window })
    return true
  }

  if (record.count >= limit) {
    return false
  }

  record.count++
  return true
}
```

## CORS Configuration

```typescript
// next.config.mjs
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://yourdomain.com' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' }
        ]
      }
    ]
  }
}
```

## Security Headers

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
  
  return response
}
```

## Testing Security

```typescript
// __tests__/security.test.ts
import { sanitizeHtml, sanitizeLog, sanitizeUrl } from '@/lib/sanitize'

describe('Security', () => {
  test('blocks XSS', () => {
    const malicious = '<script>alert("XSS")</script>'
    expect(sanitizeHtml(malicious)).toBe('')
  })

  test('blocks log injection', () => {
    const malicious = 'Error\nFAKE LOG'
    expect(sanitizeLog(malicious)).not.toContain('\n')
  })

  test('blocks SSRF', () => {
    expect(() => sanitizeUrl('http://localhost')).toThrow()
    expect(() => sanitizeUrl('http://192.168.1.1')).toThrow()
  })
})
```

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security)
- [DOMPurify Docs](https://github.com/cure53/DOMPurify)

---

**Remember**: When in doubt, sanitize! It's better to be overly cautious with user input.
