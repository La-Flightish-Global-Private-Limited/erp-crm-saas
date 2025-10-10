# Critical Security Issues Remaining - Action Required

## Summary
Full code scan identified **remaining critical security vulnerabilities** that need immediate attention.

## CRITICAL Issues (Severity: Critical)

### 1. Hardcoded Credentials (15 files)
**Risk**: Exposed API keys, secrets, tokens in source code

**Files**:
- `lib/currency.ts` - Line 22-23
- `lib/integrations.ts` - Line 59-60
- `lib/tax.ts` - Line 27-28
- `lib/route-mapping.ts` - Line 9-10
- `lib/communication-settings.ts` - Line 131-132
- `lib/inbox.ts` - Line 38-39
- `lib/orders.ts` - Line 46-47
- `lib/quotes.ts` - Line 59-60
- `lib/social-integrations.ts` - Line 29-30
- `lib/payments.ts` - Line 16-17
- `lib/notifications.ts` - Line 13-14
- `app/dashboard/advanced-settings/page.tsx` - Line 288-289

**Fix**: Move all credentials to environment variables
```typescript
// ❌ Bad
const apiKey = 'sk_live_abc123'

// ✅ Good
const apiKey = process.env.API_KEY
if (!apiKey) throw new Error('API_KEY not configured')
```

### 2. Code Injection - eval()/Function() (5 files)
**Risk**: Remote code execution, arbitrary code execution

**Files**:
- `lib/advanced-reporting.ts` - Lines 461, 470, 479
- `lib/workflow-engine.ts` - Line 44-45
- `lib/enhanced-services.ts` - Line 397-398

**Fix**: Remove eval() and Function() constructor
```typescript
// ❌ Bad
eval(userCode)
new Function(userCode)()

// ✅ Good
// Use safe alternatives like JSON.parse() or predefined functions
const allowedFunctions = { add, subtract, multiply }
allowedFunctions[userFunction]()
```

### 3. OS Command Injection (3 files)
**Risk**: System compromise, data theft

**Files**:
- `lib/workflows.ts` - Lines 329, 336-342, 343-350, 440
- `app/dashboard/workflows/page-professional.tsx` - Lines 231-232, 426-456

**Fix**: Remove exec() with user input
```typescript
// ❌ Bad
exec(`command ${userInput}`)

// ✅ Good
execFile('command', [userInput])
// Or use native Node.js APIs
```

## HIGH Issues (Severity: High)

### 4. XSS Vulnerabilities (12 files)
**Files with dangerouslySetInnerHTML**:
- `app/dashboard/advanced-settings/page.tsx` - Line 156-160
- `app/dashboard/feature-flags/page.tsx` - Lines 171-173, 210-212
- `app/dashboard/email-templates/page.tsx` - Lines 71-72, 87-88, 121-122, 233-234
- `app/dashboard/modules/page.tsx` - Line 47-63
- `app/dashboard/orders/page.tsx` - Line 130-131
- `app/dashboard/support/page.tsx` - Line 133-134
- `app/dashboard/roles/page.tsx` - Line 246-247
- `app/dashboard/security-compliance/page.tsx` - Line 394-395
- `app/dashboard/bookings/page.tsx` - Line 170-171
- `lib/realtime-service.ts` - Lines 123-125, 135-141
- `lib/exports.tsx` - Lines 61-62, 156-157, 268-380
- `lib/user-management.ts` - Lines 152-153, 180-181
- `lib/mobile-optimizations.ts` - Lines 361-362, 437-438
- `lib/email-templates.ts` - Line 378-379

**Fix**: Use useSafeHtml() hook
```typescript
import { useSafeHtml } from '@/hooks/use-safe-html'
const safe = useSafeHtml(userContent)
<div dangerouslySetInnerHTML={{ __html: safe }} />
```

### 5. Log Injection (6 files)
**Files**:
- `lib/integrations.ts` - Line 118-119
- `lib/payment-gateways.ts` - Lines 486-487, 491-492, 495-496
- `lib/realtime-service.ts` - Lines 124-125, 307-308
- `lib/workflows.ts` - Line 329-330
- `lib/export-security.ts` - Line 168-169
- `lib/error-handler.ts` - Line 19-20 (JUST CREATED - needs fix)

**Fix**: Use sanitizeLog()
```typescript
import { sanitizeLog } from '@/lib/sanitize'
console.error(sanitizeLog(error.message))
```

### 6. SSRF (4 instances)
**Files**:
- `lib/api-integration.ts` - Lines 59-60, 63-64, 70-71, 77-78

**Fix**: Use sanitizeUrl()
```typescript
import { sanitizeUrl } from '@/lib/sanitize'
const safe = sanitizeUrl(url, ['trusted.com'])
await fetch(safe)
```

### 7. Path Traversal (2 files)
**Files**:
- `lib/finance.ts` - Lines 229-230, 326-327

**Fix**: Use sanitizePath()
```typescript
import { sanitizePath } from '@/lib/sanitize'
const safe = sanitizePath(userPath)
```

### 8. Timing Attacks (2 files)
**Files**:
- `lib/user-management.ts` - Line 164-165
- `lib/password.ts` - Line 30-31 (JUST CREATED - needs fix)

**Fix**: Use constant-time comparison
```typescript
// ❌ Bad
if (password === hash) return true

// ✅ Good
import crypto from 'crypto'
return crypto.timingSafeEqual(
  Buffer.from(password),
  Buffer.from(hash)
)
```

### 9. Deserialization (1 file)
**Files**:
- `lib/api-webhooks.ts` - Line 95-96

**Fix**: Validate before deserializing
```typescript
// ❌ Bad
const obj = JSON.parse(untrustedData)

// ✅ Good
const schema = z.object({ /* define schema */ })
const obj = schema.parse(JSON.parse(untrustedData))
```

### 10. File Permissions (1 file)
**Files**:
- `lib/barcode-scanner.ts` - Line 48-49

**Fix**: Set restrictive permissions
```typescript
fs.writeFileSync(path, data, { mode: 0o600 })
```

## Quick Fix Script

Create this file to fix most issues automatically:

```typescript
// scripts/fix-security-issues.ts
import { readFileSync, writeFileSync } from 'fs'
import { glob } from 'glob'

// Fix hardcoded credentials
const files = glob.sync('lib/**/*.ts')
files.forEach(file => {
  let content = readFileSync(file, 'utf-8')
  
  // Replace hardcoded API keys
  content = content.replace(
    /apiKey\s*=\s*['"]sk_[^'"]+['"]/g,
    "apiKey = process.env.API_KEY || ''"
  )
  
  // Replace hardcoded secrets
  content = content.replace(
    /secret\s*=\s*['"][^'"]{20,}['"]/g,
    "secret = process.env.API_SECRET || ''"
  )
  
  writeFileSync(file, content)
})

console.log('Fixed hardcoded credentials')
```

## Priority Actions

### Immediate (Today)
1. ✅ Move all hardcoded credentials to .env
2. ✅ Remove all eval() and Function() calls
3. ✅ Remove all exec() with user input
4. ✅ Fix timing attack in password.ts

### This Week
1. ✅ Fix all XSS with useSafeHtml()
2. ✅ Fix all log injection with sanitizeLog()
3. ✅ Fix all SSRF with sanitizeUrl()
4. ✅ Fix path traversal with sanitizePath()

### This Month
1. Security audit
2. Penetration testing
3. Code review
4. Dependency updates

## Testing

After fixes, run:
```bash
# Security scan
npm audit

# SAST scan
npx eslint . --ext .ts,.tsx

# Build check
npm run build

# Type check
npm run type-check
```

## Monitoring

Set up alerts for:
- Failed authentication attempts
- Suspicious file access
- Unusual API calls
- Error rate spikes

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

---

**Status**: ⚠️ CRITICAL ISSUES REQUIRE IMMEDIATE ATTENTION
**Last Scanned**: 2024
**Next Scan**: After fixes applied
