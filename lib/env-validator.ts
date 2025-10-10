import { z } from 'zod'

/**
 * Validate environment variables at startup
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_APP_NAME: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
})

export function validateEnv() {
  try {
    envSchema.parse(process.env)
  } catch (error) {
    console.error('❌ Invalid environment variables:', error)
    throw new Error('Environment validation failed')
  }
}

/**
 * Check if required secrets are set in production
 */
export function checkProductionSecrets() {
  if (process.env.NODE_ENV === 'production') {
    const required = ['JWT_SECRET', 'SESSION_SECRET', 'ENCRYPTION_KEY']
    const missing = required.filter(key => !process.env[key])
    
    if (missing.length > 0) {
      console.warn('⚠️  Missing production secrets:', missing.join(', '))
    }
  }
}
