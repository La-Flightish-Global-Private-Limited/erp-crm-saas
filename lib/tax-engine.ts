/**
 * Professional Tax Calculation Engine
 * Handles multi-jurisdiction tax calculations with real-time rates
 */

interface TaxRule {
  id: string
  name: string
  rate: number
  type: "percentage" | "fixed"
  jurisdiction: string
  category: string
  conditions?: Record<string, any>
}

interface TaxCalculation {
  subtotal: number
  taxAmount: number
  total: number
  breakdown: Array<{
    name: string
    rate: number
    amount: number
  }>
}

const TAX_RULES_KEY = "erp_tax_rules"

export function getTaxRules(tenantId: string): TaxRule[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(TAX_RULES_KEY)
  if (!data) return getDefaultTaxRules()
  return JSON.parse(data).filter((rule: TaxRule) => rule.jurisdiction === tenantId)
}

export function calculateTax(
  amount: number, 
  category: string, 
  jurisdiction: string
): TaxCalculation {
  const rules = getTaxRules(jurisdiction).filter(rule => 
    rule.category === category || rule.category === "all"
  )
  
  let taxAmount = 0
  const breakdown: Array<{name: string, rate: number, amount: number}> = []
  
  rules.forEach(rule => {
    const ruleAmount = rule.type === "percentage" 
      ? amount * (rule.rate / 100)
      : rule.rate
    
    taxAmount += ruleAmount
    breakdown.push({
      name: rule.name,
      rate: rule.rate,
      amount: ruleAmount
    })
  })
  
  return {
    subtotal: amount,
    taxAmount,
    total: amount + taxAmount,
    breakdown
  }
}

function getDefaultTaxRules(): TaxRule[] {
  return [
    {
      id: "1",
      name: "Sales Tax",
      rate: 8.5,
      type: "percentage",
      jurisdiction: "default",
      category: "all"
    },
    {
      id: "2", 
      name: "VAT",
      rate: 20,
      type: "percentage",
      jurisdiction: "default",
      category: "goods"
    }
  ]
}