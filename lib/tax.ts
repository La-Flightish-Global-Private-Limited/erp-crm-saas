export interface TaxRule {
  id: string
  tenantId: string
  name: string
  type: "VAT" | "GST" | "Sales Tax" | "Custom"
  rate: number
  region?: string
  country?: string
  state?: string
  isDefault: boolean
  active: boolean
  description?: string
  createdAt: string
}

export interface TaxCalculation {
  subtotal: number
  taxAmount: number
  total: number
  appliedRules: {
    ruleId: string
    ruleName: string
    rate: number
    amount: number
  }[]
}

const STORAGE_KEY = "tax_rules"

export function getTaxRules(tenantId: string): TaxRule[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(`${STORAGE_KEY}_${tenantId}`)
  return stored ? JSON.parse(stored) : []
}

export function saveTaxRule(rule: TaxRule): void {
  if (typeof window === "undefined") return
  const rules = getTaxRules(rule.tenantId)
  
  // If setting as default, unset other defaults
  if (rule.isDefault) {
    rules.forEach((r) => {
      if (r.id !== rule.id) r.isDefault = false
    })
  }

  const index = rules.findIndex((r) => r.id === rule.id)
  if (index >= 0) {
    rules[index] = rule
  } else {
    rules.push(rule)
  }

  localStorage.setItem(`${STORAGE_KEY}_${rule.tenantId}`, JSON.stringify(rules))
}

export function deleteTaxRule(tenantId: string, ruleId: string): void {
  if (typeof window === "undefined") return
  const rules = getTaxRules(tenantId).filter((r) => r.id !== ruleId)
  localStorage.setItem(`${STORAGE_KEY}_${tenantId}`, JSON.stringify(rules))
}

export function getDefaultTaxRule(tenantId: string): TaxRule | null {
  const rules = getTaxRules(tenantId)
  return rules.find((r) => r.isDefault && r.active) || null
}

export function getTaxRuleByRegion(tenantId: string, country?: string, state?: string): TaxRule | null {
  const rules = getTaxRules(tenantId).filter((r) => r.active)

  // Try exact match
  if (country && state) {
    const exact = rules.find((r) => r.country === country && r.state === state)
    if (exact) return exact
  }

  // Try country match
  if (country) {
    const countryMatch = rules.find((r) => r.country === country && !r.state)
    if (countryMatch) return countryMatch
  }

  // Return default
  return getDefaultTaxRule(tenantId)
}

export function calculateTax(subtotal: number, taxRules: TaxRule[]): TaxCalculation {
  let totalTax = 0
  const appliedRules: TaxCalculation["appliedRules"] = []

  taxRules.forEach((rule) => {
    if (rule.active) {
      const taxAmount = subtotal * (rule.rate / 100)
      totalTax += taxAmount
      appliedRules.push({
        ruleId: rule.id,
        ruleName: rule.name,
        rate: rule.rate,
        amount: taxAmount,
      })
    }
  })

  return {
    subtotal,
    taxAmount: totalTax,
    total: subtotal + totalTax,
    appliedRules,
  }
}

export function initializeDefaultTaxRules(tenantId: string): void {
  const existing = getTaxRules(tenantId)
  if (existing.length > 0) return

  const defaultRules: Omit<TaxRule, "id" | "createdAt">[] = [
    {
      tenantId,
      name: "Standard VAT",
      type: "VAT",
      rate: 20,
      isDefault: true,
      active: true,
      description: "Standard VAT rate",
    },
    {
      tenantId,
      name: "Reduced VAT",
      type: "VAT",
      rate: 5,
      isDefault: false,
      active: true,
      description: "Reduced VAT for specific goods",
    },
    {
      tenantId,
      name: "Zero Rate",
      type: "VAT",
      rate: 0,
      isDefault: false,
      active: true,
      description: "Zero-rated items",
    },
  ]

  defaultRules.forEach((rule) => {
    saveTaxRule({
      ...rule,
      id: `tax_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    })
  })
}
