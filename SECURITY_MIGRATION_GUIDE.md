# Security Migration Guide

## How to Apply Security Fixes to Existing Components

This guide shows you how to update existing code to use the new security utilities.

## 1. Fixing XSS in React Components

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO XSS
export function UserProfile({ bio }: { bio: string }) {
  return (
    <div>
      <h2>About Me</h2>
      <div dangerouslySetInnerHTML={{ __html: bio }} />
    </div>
  )
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM XSS
import { useSafeHtml } from '@/hooks/use-safe-html'

export function UserProfile({ bio }: { bio: string }) {
  const safeBio = useSafeHtml(bio)
  
  return (
    <div>
      <h2>About Me</h2>
      <div dangerouslySetInnerHTML={{ __html: safeBio }} />
    </div>
  )
}
```

## 2. Fixing Log Injection in API Routes

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO LOG INJECTION
export async function POST(request: NextRequest) {
  try {
    // ... code ...
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM LOG INJECTION
import { sanitizeLog } from '@/lib/sanitize'

export async function POST(request: NextRequest) {
  try {
    // ... code ...
  } catch (error) {
    console.error('API Error:', sanitizeLog(error instanceof Error ? error.message : String(error)))
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
```

## 3. Fixing SSRF in External API Calls

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO SSRF
export async function fetchExternalData(url: string) {
  const response = await fetch(url)
  return response.json()
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM SSRF
import { sanitizeUrl } from '@/lib/sanitize'

export async function fetchExternalData(url: string) {
  const allowedHosts = ['api.example.com', 'cdn.example.com']
  const safeUrl = sanitizeUrl(url, allowedHosts)
  const response = await fetch(safeUrl)
  return response.json()
}
```

## 4. Fixing Path Traversal in File Operations

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO PATH TRAVERSAL
export async function getFile(filename: string) {
  const filePath = path.join('/uploads', filename)
  return fs.readFile(filePath)
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM PATH TRAVERSAL
import { sanitizePath } from '@/lib/sanitize'

export async function getFile(filename: string) {
  const safeFilename = sanitizePath(filename)
  const filePath = path.join('/uploads', safeFilename)
  return fs.readFile(filePath)
}
```

## 5. Fixing Command Injection

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO COMMAND INJECTION
import { exec } from 'child_process'

export function processImage(filename: string) {
  exec(`convert ${filename} output.png`, (error, stdout) => {
    // ...
  })
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM COMMAND INJECTION
import { execFile } from 'child_process'

export function processImage(filename: string) {
  execFile('convert', [filename, 'output.png'], (error, stdout) => {
    // ...
  })
}
```

## 6. Displaying User Input Safely

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE IF INPUT CONTAINS HTML
export function Comment({ text }: { text: string }) {
  return <p>{text}</p>
}
```

### After (Secure):
```typescript
// ✅ PROTECTED - HTML ENTITIES ESCAPED
import { sanitizeInput } from '@/lib/sanitize'

export function Comment({ text }: { text: string }) {
  return <p>{sanitizeInput(text)}</p>
}
```

## 7. Handling Rich Text Content

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO XSS
export function Article({ content }: { content: string }) {
  return (
    <article>
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </article>
  )
}
```

### After (Secure):
```typescript
// ✅ PROTECTED WITH DOMPURIFY
import { useSafeHtml } from '@/hooks/use-safe-html'

export function Article({ content }: { content: string }) {
  const safeContent = useSafeHtml(content)
  
  return (
    <article>
      <div dangerouslySetInnerHTML={{ __html: safeContent }} />
    </article>
  )
}
```

## 8. Server-Side HTML Sanitization

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO XSS
export async function POST(request: NextRequest) {
  const { content } = await request.json()
  
  await db.post.create({
    data: { content }
  })
  
  return NextResponse.json({ success: true })
}
```

### After (Secure):
```typescript
// ✅ SANITIZED BEFORE STORAGE
import { sanitizeHtml } from '@/lib/sanitize'

export async function POST(request: NextRequest) {
  const { content } = await request.json()
  const safeContent = sanitizeHtml(content)
  
  await db.post.create({
    data: { content: safeContent }
  })
  
  return NextResponse.json({ success: true })
}
```

## 9. Logging User Actions

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO LOG INJECTION
export function logUserAction(username: string, action: string) {
  console.log(`User ${username} performed ${action}`)
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM LOG INJECTION
import { sanitizeLog } from '@/lib/sanitize'

export function logUserAction(username: string, action: string) {
  console.log(`User ${sanitizeLog(username)} performed ${sanitizeLog(action)}`)
}
```

## 10. Webhook URL Validation

### Before (Vulnerable):
```typescript
// ❌ VULNERABLE TO SSRF
export async function sendWebhook(webhookUrl: string, data: any) {
  await fetch(webhookUrl, {
    method: 'POST',
    body: JSON.stringify(data)
  })
}
```

### After (Secure):
```typescript
// ✅ PROTECTED FROM SSRF
import { sanitizeUrl } from '@/lib/sanitize'

export async function sendWebhook(webhookUrl: string, data: any) {
  const safeUrl = sanitizeUrl(webhookUrl, ['hooks.example.com'])
  
  await fetch(safeUrl, {
    method: 'POST',
    body: JSON.stringify(data)
  })
}
```

## Common Patterns

### Pattern 1: User-Generated Content
```typescript
import { useSafeHtml } from '@/hooks/use-safe-html'

function UserContent({ html }: { html: string }) {
  const safe = useSafeHtml(html)
  return <div dangerouslySetInnerHTML={{ __html: safe }} />
}
```

### Pattern 2: Error Logging
```typescript
import { sanitizeLog } from '@/lib/sanitize'

try {
  // code
} catch (error) {
  console.error(sanitizeLog(error instanceof Error ? error.message : String(error)))
}
```

### Pattern 3: External URLs
```typescript
import { sanitizeUrl } from '@/lib/sanitize'

const safeUrl = sanitizeUrl(userUrl, ['trusted.com'])
await fetch(safeUrl)
```

### Pattern 4: File Paths
```typescript
import { sanitizePath } from '@/lib/sanitize'

const safePath = sanitizePath(userFilename)
const fullPath = path.join(baseDir, safePath)
```

### Pattern 5: Text Display
```typescript
import { sanitizeInput } from '@/lib/sanitize'

<p>{sanitizeInput(userText)}</p>
```

## Bulk Migration Script

Use this script to find files that need updating:

```bash
# Find files with dangerouslySetInnerHTML
grep -r "dangerouslySetInnerHTML" --include="*.tsx" --include="*.ts" .

# Find files with console.error
grep -r "console.error" --include="*.ts" app/api/

# Find files with fetch
grep -r "fetch(" --include="*.ts" .

# Find files with exec
grep -r "exec(" --include="*.ts" .
```

## Testing Your Changes

### Test XSS Protection
```typescript
const malicious = '<script>alert("XSS")</script><img src=x onerror=alert(1)>'
const safe = sanitizeHtml(malicious)
expect(safe).not.toContain('<script>')
expect(safe).not.toContain('onerror')
```

### Test Log Injection Protection
```typescript
const malicious = 'Error\nINFO: Fake admin login'
const safe = sanitizeLog(malicious)
expect(safe).not.toContain('\n')
```

### Test SSRF Protection
```typescript
expect(() => sanitizeUrl('http://localhost:8080')).toThrow()
expect(() => sanitizeUrl('http://192.168.1.1')).toThrow()
expect(() => sanitizeUrl('http://10.0.0.1')).toThrow()
```

### Test Path Traversal Protection
```typescript
const malicious = '../../../etc/passwd'
const safe = sanitizePath(malicious)
expect(safe).not.toContain('..')
expect(safe).not.toContain('/')
```

## Checklist for Each File

When updating a file, verify:

- [ ] All user input is sanitized
- [ ] All HTML content uses sanitizeHtml() or useSafeHtml()
- [ ] All error logs use sanitizeLog()
- [ ] All external URLs use sanitizeUrl()
- [ ] All file paths use sanitizePath()
- [ ] No exec() with user input
- [ ] Input validation with Zod schemas
- [ ] Tests updated to verify security

## Priority Order

1. **Critical**: API routes with user input
2. **High**: Components rendering user HTML
3. **Medium**: Logging statements
4. **Low**: Internal utilities

## Getting Help

If you're unsure about a specific case:

1. Check `SECURITY_QUICK_REFERENCE.md`
2. Review `lib/sanitize.ts` implementation
3. Look at examples in this guide
4. Ask the security team

## Automated Tools

Consider using these tools to find vulnerabilities:

```bash
# ESLint security plugin
npm install --save-dev eslint-plugin-security

# Dependency audit
npm audit

# SAST scanning
npm install --save-dev @microsoft/eslint-plugin-sdl
```

## Final Verification

After migration, run:

```bash
# Build check
npm run build

# Type check
npm run type-check

# Lint check
npm run lint

# Security audit
npm audit

# Run tests
npm test
```

---

**Remember**: Security is not a one-time fix. Always sanitize user input and validate external data.
