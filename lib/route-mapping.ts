/**
 * Route Mapping & Navigation System
 * Fixes routing and navigation issues
 */

export const ROUTE_MAP = {
  // Auth routes
  '/auth/login': '/app/auth/login/page.tsx',
  '/auth/signup': '/app/auth/signup/page.tsx',
  '/auth/reset-password': '/app/auth/reset-password/page.tsx',
  
  // Dashboard routes
  '/dashboard': '/app/dashboard/page.tsx',
  '/dashboard/contacts': '/app/dashboard/contacts/page.tsx',
  '/dashboard/leads': '/app/dashboard/leads/page.tsx',
  '/dashboard/deals': '/app/dashboard/sales/page.tsx',
  '/dashboard/orders': '/app/dashboard/orders/page.tsx',
  '/dashboard/invoices': '/app/dashboard/finance/page.tsx',
  '/dashboard/products': '/app/dashboard/inventory/page.tsx',
  '/dashboard/users': '/app/dashboard/users/page.tsx',
  '/dashboard/settings': '/app/dashboard/settings/page.tsx',
  '/dashboard/reports': '/app/dashboard/reports/page.tsx',
  
  // API routes
  '/api/auth': '/app/api/auth/route.ts',
  '/api/contacts': '/app/api/contacts/route.ts',
  '/api/leads': '/app/api/leads/route.ts',
  '/api/orders': '/app/api/orders/route.ts'
} as const

export function getRoutePath(route: keyof typeof ROUTE_MAP): string {
  return ROUTE_MAP[route]
}

export function isValidRoute(path: string): boolean {
  return path in ROUTE_MAP
}

// Navigation helper
export function navigateTo(path: string) {
  if (typeof window !== 'undefined') {
    window.location.href = path
  }
}