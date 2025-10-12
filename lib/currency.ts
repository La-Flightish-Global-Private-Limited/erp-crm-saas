export interface Currency {
  code: string
  name: string
  symbol: string
  decimals: number
  active: boolean
}

export interface ExchangeRate {
  from: string
  to: string
  rate: number
  updatedAt: string
}

export interface CurrencyConfig {
  tenantId: string
  baseCurrency: string
  currencies: Currency[]
  exchangeRates: ExchangeRate[]
}

const STORAGE_KEY = "currency_config"

export const DEFAULT_CURRENCIES: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", decimals: 2, active: true },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2, active: true },
  { code: "GBP", name: "British Pound", symbol: "£", decimals: 2, active: true },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", decimals: 0, active: true },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", decimals: 2, active: true },
  { code: "INR", name: "Indian Rupee", symbol: "₹", decimals: 2, active: true },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", decimals: 2, active: false },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", decimals: 2, active: false },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", decimals: 2, active: false },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", decimals: 2, active: false },
]

export function getCurrencyConfig(tenantId: string): CurrencyConfig {
  if (typeof window === "undefined") {
    return {
      tenantId,
      baseCurrency: "USD",
      currencies: DEFAULT_CURRENCIES,
      exchangeRates: [],
    }
  }

  const stored = localStorage.getItem(`${STORAGE_KEY}_${tenantId}`)
  if (stored) {
    return JSON.parse(stored)
  }

  const defaultConfig: CurrencyConfig = {
    tenantId,
    baseCurrency: "USD",
    currencies: DEFAULT_CURRENCIES,
    exchangeRates: [],
  }

  saveCurrencyConfig(defaultConfig)
  return defaultConfig
}

export function saveCurrencyConfig(config: CurrencyConfig): void {
  if (typeof window === "undefined") return
  localStorage.setItem(`${STORAGE_KEY}_${config.tenantId}`, JSON.stringify(config))
}

export function convertCurrency(amount: number, from: string, to: string, config: CurrencyConfig): number {
  if (from === to) return amount

  const rate = config.exchangeRates.find((r) => r.from === from && r.to === to)
  if (rate) {
    return amount * rate.rate
  }

  // Try reverse rate
  const reverseRate = config.exchangeRates.find((r) => r.from === to && r.to === from)
  if (reverseRate) {
    return amount / reverseRate.rate
  }

  // Convert through base currency
  if (from !== config.baseCurrency) {
    const toBase = config.exchangeRates.find((r) => r.from === from && r.to === config.baseCurrency)
    if (toBase) {
      const baseAmount = amount * toBase.rate
      if (to === config.baseCurrency) return baseAmount

      const fromBase = config.exchangeRates.find((r) => r.from === config.baseCurrency && r.to === to)
      if (fromBase) {
        return baseAmount * fromBase.rate
      }
    }
  }

  return amount
}

export function formatCurrency(amount: number, currencyCode: string, config: CurrencyConfig): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    amount = 0
  }
  
  const currency = config.currencies.find((c) => c.code === currencyCode)
  if (!currency) return `${amount.toFixed(2)} ${currencyCode}`

  const formatted = amount.toFixed(currency.decimals)
  return `${currency.symbol}${formatted}`
}

export function updateExchangeRate(tenantId: string, from: string, to: string, rate: number): void {
  const config = getCurrencyConfig(tenantId)
  const existingIndex = config.exchangeRates.findIndex((r) => r.from === from && r.to === to)

  const newRate: ExchangeRate = {
    from,
    to,
    rate,
    updatedAt: new Date().toISOString(),
  }

  if (existingIndex >= 0) {
    config.exchangeRates[existingIndex] = newRate
  } else {
    config.exchangeRates.push(newRate)
  }

  saveCurrencyConfig(config)
}

export function addCustomCurrency(tenantId: string, currency: Currency): void {
  const config = getCurrencyConfig(tenantId)
  if (!config.currencies.find((c) => c.code === currency.code)) {
    config.currencies.push(currency)
    saveCurrencyConfig(config)
  }
}

export function toggleCurrencyActive(tenantId: string, currencyCode: string, active: boolean): void {
  const config = getCurrencyConfig(tenantId)
  const currency = config.currencies.find((c) => c.code === currencyCode)
  if (currency) {
    currency.active = active
    saveCurrencyConfig(config)
  }
}

export function setBaseCurrency(tenantId: string, currencyCode: string): void {
  const config = getCurrencyConfig(tenantId)
  config.baseCurrency = currencyCode
  saveCurrencyConfig(config)
}
