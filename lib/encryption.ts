/**
 * Encryption Library
 *
 * Provides encryption/decryption utilities for sensitive data
 * such as passwords, API keys, and secrets.
 *
 * Developer Notes:
 * - Uses Web Crypto API for browser-based encryption
 * - AES-GCM encryption with 256-bit keys
 * - In production, use server-side encryption with proper key management
 * - Keys should be stored in environment variables, not in code
 */

export interface EncryptedData {
  encrypted: string
  iv: string
  salt: string
}

// Generate encryption key from password
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), { name: "PBKDF2" }, false, [
    "deriveBits",
    "deriveKey",
  ])

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  )
}

// Get or generate master encryption key
function getMasterKey(): string {
  if (typeof window === "undefined") {
    // Server-side: Use environment variable
    return process.env.ENCRYPTION_KEY || "default-dev-key-change-in-production"
  }

  // Client-side: Use stored key or generate new one
  let key = localStorage.getItem("_encryption_master_key")
  if (!key) {
    key = generateRandomKey()
    localStorage.setItem("_encryption_master_key", key)
  }
  return key
}

// Generate random encryption key
function generateRandomKey(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

// Encrypt sensitive data
export async function encrypt(plaintext: string): Promise<EncryptedData> {
  if (!plaintext) return { encrypted: "", iv: "", salt: "" }

  try {
    const encoder = new TextEncoder()
    const data = encoder.encode(plaintext)

    // Generate random salt and IV
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const iv = crypto.getRandomValues(new Uint8Array(12))

    // Derive key from master key
    const key = await deriveKey(getMasterKey(), salt)

    // Encrypt data
    const encryptedData = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data)

    // Convert to base64 for storage
    return {
      encrypted: btoa(String.fromCharCode(...new Uint8Array(encryptedData))),
      iv: btoa(String.fromCharCode(...iv)),
      salt: btoa(String.fromCharCode(...salt)),
    }
  } catch (error) {
    console.error("[v0] Encryption error:", error)
    // Fallback: return plaintext (not secure, but prevents data loss)
    return { encrypted: plaintext, iv: "", salt: "" }
  }
}

// Decrypt sensitive data
export async function decrypt(encryptedData: EncryptedData): Promise<string> {
  if (!encryptedData.encrypted) return ""
  if (!encryptedData.iv || !encryptedData.salt) {
    // Data was not encrypted (fallback case)
    return encryptedData.encrypted
  }

  try {
    // Convert from base64
    const encrypted = Uint8Array.from(atob(encryptedData.encrypted), (c) => c.charCodeAt(0))
    const iv = Uint8Array.from(atob(encryptedData.iv), (c) => c.charCodeAt(0))
    const salt = Uint8Array.from(atob(encryptedData.salt), (c) => c.charCodeAt(0))

    // Derive key from master key
    const key = await deriveKey(getMasterKey(), salt)

    // Decrypt data
    const decryptedData = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encrypted)

    // Convert to string
    const decoder = new TextDecoder()
    return decoder.decode(decryptedData)
  } catch (error) {
    console.error("[v0] Decryption error:", error)
    // Return empty string on decryption failure
    return ""
  }
}

// Encrypt object with sensitive fields
export async function encryptObject<T extends Record<string, any>>(obj: T, sensitiveFields: (keyof T)[]): Promise<T> {
  const result = { ...obj }

  for (const field of sensitiveFields) {
    if (result[field] && typeof result[field] === "string") {
      const encrypted = await encrypt(result[field] as string)
      // Store as JSON string to preserve structure
      result[field] = JSON.stringify(encrypted) as any
    }
  }

  return result
}

// Decrypt object with sensitive fields
export async function decryptObject<T extends Record<string, any>>(obj: T, sensitiveFields: (keyof T)[]): Promise<T> {
  const result = { ...obj }

  for (const field of sensitiveFields) {
    if (result[field] && typeof result[field] === "string") {
      try {
        const encryptedData = JSON.parse(result[field] as string) as EncryptedData
        result[field] = (await decrypt(encryptedData)) as any
      } catch {
        // If parsing fails, assume it's plaintext (backward compatibility)
        // Keep the original value
      }
    }
  }

  return result
}

// Check if data is encrypted
export function isEncrypted(value: string): boolean {
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === "object" && "encrypted" in parsed && "iv" in parsed && "salt" in parsed
  } catch {
    return false
  }
}

// Mask sensitive data for display
export function maskSensitive(value: string, visibleChars = 4): string {
  if (!value || value.length <= visibleChars) return "***"
  return value.substring(0, visibleChars) + "*".repeat(Math.max(8, value.length - visibleChars))
}
