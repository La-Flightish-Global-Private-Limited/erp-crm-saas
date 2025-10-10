export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  price: number
  currency: string
  billingInterval: "monthly" | "quarterly" | "yearly"
  features: string[]
  isActive: boolean
  trialDays: number
  setupFee: number
  createdAt: Date
}

export interface Subscription {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  planId: string
  planName: string
  status: "active" | "past_due" | "canceled" | "trialing" | "paused"
  currentPeriodStart: Date
  currentPeriodEnd: Date
  cancelAtPeriodEnd: boolean
  trialEnd: Date | null
  amount: number
  currency: string
  billingInterval: "monthly" | "quarterly" | "yearly"
  nextBillingDate: Date
  paymentMethod: string
  createdAt: Date
}

// Mock data
const mockPlans: SubscriptionPlan[] = [
  {
    id: "1",
    name: "Starter",
    description: "Perfect for freelancers and small businesses",
    price: 29,
    currency: "USD",
    billingInterval: "monthly",
    features: ["Up to 50 invoices/month", "Basic reporting", "Email support", "1 user"],
    isActive: true,
    trialDays: 14,
    setupFee: 0,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    name: "Professional",
    description: "For growing businesses",
    price: 79,
    currency: "USD",
    billingInterval: "monthly",
    features: ["Unlimited invoices", "Advanced reporting", "Priority support", "5 users", "API access"],
    isActive: true,
    trialDays: 14,
    setupFee: 0,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "3",
    name: "Enterprise",
    description: "For large organizations",
    price: 199,
    currency: "USD",
    billingInterval: "monthly",
    features: [
      "Unlimited everything",
      "Custom reporting",
      "24/7 support",
      "Unlimited users",
      "API access",
      "Dedicated account manager",
    ],
    isActive: true,
    trialDays: 30,
    setupFee: 500,
    createdAt: new Date("2024-01-01"),
  },
]

const mockSubscriptions: Subscription[] = [
  {
    id: "1",
    customerId: "1",
    customerName: "Acme Corp",
    customerEmail: "billing@acme.com",
    planId: "2",
    planName: "Professional",
    status: "active",
    currentPeriodStart: new Date("2024-01-01"),
    currentPeriodEnd: new Date("2024-02-01"),
    cancelAtPeriodEnd: false,
    trialEnd: null,
    amount: 79,
    currency: "USD",
    billingInterval: "monthly",
    nextBillingDate: new Date("2024-02-01"),
    paymentMethod: "card_****4242",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    customerId: "2",
    customerName: "TechStart Inc",
    customerEmail: "admin@techstart.com",
    planId: "1",
    planName: "Starter",
    status: "trialing",
    currentPeriodStart: new Date("2024-01-15"),
    currentPeriodEnd: new Date("2024-02-15"),
    cancelAtPeriodEnd: false,
    trialEnd: new Date("2024-01-29"),
    amount: 29,
    currency: "USD",
    billingInterval: "monthly",
    nextBillingDate: new Date("2024-01-29"),
    paymentMethod: "card_****5555",
    createdAt: new Date("2024-01-15"),
  },
]

export function getSubscriptionPlans(): SubscriptionPlan[] {
  return mockPlans
}

export function getSubscriptions(): Subscription[] {
  return mockSubscriptions
}

export function getSubscriptionById(id: string): Subscription | undefined {
  return mockSubscriptions.find((s) => s.id === id)
}

export function createSubscriptionPlan(plan: Omit<SubscriptionPlan, "id" | "createdAt">): SubscriptionPlan {
  const newPlan: SubscriptionPlan = {
    ...plan,
    id: String(mockPlans.length + 1),
    createdAt: new Date(),
  }
  mockPlans.push(newPlan)
  return newPlan
}

export function updateSubscriptionPlan(id: string, updates: Partial<SubscriptionPlan>): SubscriptionPlan | null {
  const index = mockPlans.findIndex((p) => p.id === id)
  if (index === -1) return null
  mockPlans[index] = { ...mockPlans[index], ...updates }
  return mockPlans[index]
}

export function createSubscription(subscription: Omit<Subscription, "id" | "createdAt">): Subscription {
  const newSubscription: Subscription = {
    ...subscription,
    id: String(mockSubscriptions.length + 1),
    createdAt: new Date(),
  }
  mockSubscriptions.push(newSubscription)
  return newSubscription
}

export function updateSubscription(id: string, updates: Partial<Subscription>): Subscription | null {
  const index = mockSubscriptions.findIndex((s) => s.id === id)
  if (index === -1) return null
  mockSubscriptions[index] = { ...mockSubscriptions[index], ...updates }
  return mockSubscriptions[index]
}

export function cancelSubscription(id: string, immediate = false): Subscription | null {
  const subscription = mockSubscriptions.find((s) => s.id === id)
  if (!subscription) return null

  if (immediate) {
    subscription.status = "canceled"
  } else {
    subscription.cancelAtPeriodEnd = true
  }

  return subscription
}

export function getSubscriptionMetrics() {
  const total = mockSubscriptions.length
  const active = mockSubscriptions.filter((s) => s.status === "active").length
  const trialing = mockSubscriptions.filter((s) => s.status === "trialing").length
  const pastDue = mockSubscriptions.filter((s) => s.status === "past_due").length
  const mrr = mockSubscriptions
    .filter((s) => s.status === "active")
    .reduce((sum, s) => {
      const monthlyAmount =
        s.billingInterval === "yearly" ? s.amount / 12 : s.billingInterval === "quarterly" ? s.amount / 3 : s.amount
      return sum + monthlyAmount
    }, 0)

  return { total, active, trialing, pastDue, mrr }
}
