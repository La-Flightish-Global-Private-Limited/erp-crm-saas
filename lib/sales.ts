export type PipelineStage = "prospecting" | "qualification" | "proposal" | "negotiation" | "closed_won" | "closed_lost"

export interface Deal {
  id: string
  tenantId: string
  title: string
  contactId?: string
  contactName: string
  company: string
  value: number
  stage: PipelineStage
  probability: number
  expectedCloseDate: string
  description: string
  notes: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export const pipelineStages: { key: PipelineStage; label: string; color: string }[] = [
  { key: "prospecting", label: "Prospecting", color: "#1890ff" },
  { key: "qualification", label: "Qualification", color: "#52c41a" },
  { key: "proposal", label: "Proposal", color: "#faad14" },
  { key: "negotiation", label: "Negotiation", color: "#722ed1" },
  { key: "closed_won", label: "Closed Won", color: "#52c41a" },
  { key: "closed_lost", label: "Closed Lost", color: "#f5222d" },
]

export function getDeals(tenantId: string): Deal[] {
  if (typeof window === "undefined") return []
  const deals = JSON.parse(localStorage.getItem("deals") || "[]")
  return deals.filter((d: Deal) => d.tenantId === tenantId)
}

export function saveDeal(deal: Deal): void {
  if (typeof window === "undefined") return
  const deals = JSON.parse(localStorage.getItem("deals") || "[]")
  const existingIndex = deals.findIndex((d: Deal) => d.id === deal.id)

  if (existingIndex >= 0) {
    deals[existingIndex] = { ...deal, updatedAt: new Date().toISOString() }
  } else {
    deals.push(deal)
  }

  localStorage.setItem("deals", JSON.stringify(deals))
}

export function deleteDeal(dealId: string): void {
  if (typeof window === "undefined") return
  const deals = JSON.parse(localStorage.getItem("deals") || "[]")
  const filtered = deals.filter((d: Deal) => d.id !== dealId)
  localStorage.setItem("deals", JSON.stringify(filtered))
}

export function updateDealStage(dealId: string, newStage: PipelineStage): void {
  if (typeof window === "undefined") return
  const deals = JSON.parse(localStorage.getItem("deals") || "[]")
  const dealIndex = deals.findIndex((d: Deal) => d.id === dealId)

  if (dealIndex >= 0) {
    deals[dealIndex].stage = newStage
    deals[dealIndex].updatedAt = new Date().toISOString()
    localStorage.setItem("deals", JSON.stringify(deals))
  }
}

export function getDealsByStage(tenantId: string): Record<PipelineStage, Deal[]> {
  const deals = getDeals(tenantId)
  const grouped: Record<PipelineStage, Deal[]> = {
    prospecting: [],
    qualification: [],
    proposal: [],
    negotiation: [],
    closed_won: [],
    closed_lost: [],
  }

  deals.forEach((deal) => {
    grouped[deal.stage].push(deal)
  })

  return grouped
}
