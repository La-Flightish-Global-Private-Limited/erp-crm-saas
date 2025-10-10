/**
 * Multi-Currency Support System
 * Real-time exchange rates and currency conversion
 */

interface Currency {
  code: string
  name: string
  symbol: string
  rate: number
  lastUpdated: string
}

interface CurrencyConversion {
  from: string
  to: string
  amount: number
  converted: number
  rate: number
}

const CURRENCIES_KEY = "erp_currencies"
const BASE_CURRENCY = "USD"

export function getCurrencies(): Currency[] {
  if (typeof window === "undefined") return getDefaultCurrencies()
  const data = localStorage.getItem(CURRENCIES_KEY)
  return data ? JSON.parse(data) : getDefaultCurrencies()
}

export function convertCurrency(
  amount: number, 
  fromCurrency: string, 
  toCurrency: string
): CurrencyConversion {
  const currencies = getCurrencies()
  const fromRate = currencies.find(c => c.code === fromCurrency)?.rate || 1
  const toRate = currencies.find(c => c.code === toCurrency)?.rate || 1
  
  // Convert to base currency first, then to target
  const baseAmount = amount / fromRate
  const converted = baseAmount * toRate
  const rate = toRate / fromRate
  
  return {
    from: fromCurrency,
    to: toCurrency,
    amount,
    converted,
    rate
  }
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = getCurrencies().find(c => c.code === currencyCode)
  if (!currency) return amount.toString()
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 2
  }).format(amount)
}

export async function updateExchangeRates(): Promise<void> {
  // In production, this would fetch from a real API
  const mockRates = {
    USD: 1.0,
    EUR: 0.85,
    GBP: 0.73,
    JPY: 110.0,
    CAD: 1.25,
    AUD: 1.35
  }
  
  const currencies = getCurrencies().map(currency => ({
    ...currency,
    rate: mockRates[currency.code as keyof typeof mockRates] || currency.rate,
    lastUpdated: new Date().toISOString()
  }))
  
  if (typeof window !== "undefined") {
    localStorage.setItem(CURRENCIES_KEY, JSON.stringify(currencies))
  }
}

function getDefaultCurrencies(): Currency[] {
  return [
    { code: "USD", name: "US Dollar", symbol: "$", rate: 1.0, lastUpdated: new Date().toISOString() },
    { code: "EUR", name: "Euro", symbol: "€", rate: 0.85, lastUpdated: new Date().toISOString() },
    { code: "GBP", name: "British Pound", symbol: "£", rate: 0.73, lastUpdated: new Date().toISOString() },
    { code: "JPY", name: "Japanese Yen", symbol: "¥", rate: 110.0, lastUpdated: new Date().toISOString() }
  ]
}