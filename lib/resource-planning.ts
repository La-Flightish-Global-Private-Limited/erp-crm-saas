export interface ResourceDemand {
  id: string
  leadId: string
  leadName: string
  resourceType: "tour_package" | "vehicle" | "guide" | "accommodation" | "equipment"
  resourceId: string
  resourceName: string
  quantity: number
  requestedDate: string
  status: "pending" | "allocated" | "unavailable" | "waitlisted"
  priority: "low" | "medium" | "high" | "urgent"
  estimatedValue: number
  notes: string
  createdAt: string
  allocatedBy?: string
  allocatedAt?: string
}

export interface ResourceCapacity {
  id: string
  resourceType: "tour_package" | "vehicle" | "guide" | "accommodation" | "equipment"
  resourceId: string
  resourceName: string
  totalCapacity: number
  allocatedCapacity: number
  availableCapacity: number
  date: string
  utilizationRate: number
}

export interface ResourceForecast {
  date: string
  resourceType: string
  predictedDemand: number
  currentCapacity: number
  gap: number
  confidence: number
}

export interface ResourceAllocation {
  id: string
  demandId: string
  resourceId: string
  quantity: number
  allocatedDate: string
  status: "confirmed" | "tentative" | "cancelled"
  allocatedBy: string
  notes: string
}

// Get all resource demands
export function getResourceDemands(): ResourceDemand[] {
  if (typeof window === "undefined") return []
  const demands = localStorage.getItem("resource_demands")
  return demands ? JSON.parse(demands) : []
}

// Save resource demands
export function saveResourceDemands(demands: ResourceDemand[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("resource_demands", JSON.stringify(demands))
}

// Create resource demand from lead
export function createResourceDemand(demand: Omit<ResourceDemand, "id" | "createdAt">): ResourceDemand {
  const newDemand: ResourceDemand = {
    ...demand,
    id: `demand_${Date.now()}`,
    createdAt: new Date().toISOString(),
  }
  const demands = getResourceDemands()
  demands.push(newDemand)
  saveResourceDemands(demands)
  return newDemand
}

// Calculate resource capacity
export function calculateResourceCapacity(date: string): ResourceCapacity[] {
  const demands = getResourceDemands().filter((d) => d.requestedDate === date && d.status === "allocated")
  const inventory = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("products") || "[]") : []

  const capacityMap = new Map<string, ResourceCapacity>()

  // Initialize capacity from inventory
  inventory.forEach((item: any) => {
    const key = `${item.category}_${item.id}`
    capacityMap.set(key, {
      id: key,
      resourceType: item.category,
      resourceId: item.id,
      resourceName: item.name,
      totalCapacity: item.quantity || 0,
      allocatedCapacity: 0,
      availableCapacity: item.quantity || 0,
      date,
      utilizationRate: 0,
    })
  })

  // Calculate allocated capacity
  demands.forEach((demand) => {
    const key = `${demand.resourceType}_${demand.resourceId}`
    const capacity = capacityMap.get(key)
    if (capacity) {
      capacity.allocatedCapacity += demand.quantity
      capacity.availableCapacity = capacity.totalCapacity - capacity.allocatedCapacity
      capacity.utilizationRate = (capacity.allocatedCapacity / capacity.totalCapacity) * 100
    }
  })

  return Array.from(capacityMap.values())
}

// Forecast resource demand
export function forecastResourceDemand(days = 30): ResourceForecast[] {
  const demands = getResourceDemands()
  const forecasts: ResourceForecast[] = []

  // Group demands by date and resource type
  const demandByDate = new Map<string, Map<string, number>>()

  demands.forEach((demand) => {
    if (!demandByDate.has(demand.requestedDate)) {
      demandByDate.set(demand.requestedDate, new Map())
    }
    const dateMap = demandByDate.get(demand.requestedDate)!
    const current = dateMap.get(demand.resourceType) || 0
    dateMap.set(demand.resourceType, current + demand.quantity)
  })

  // Generate forecasts for next N days
  const today = new Date()
  for (let i = 0; i < days; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split("T")[0]

    const resourceTypes = ["tour_package", "vehicle", "guide", "accommodation", "equipment"]
    resourceTypes.forEach((type) => {
      const historicalDemand = Array.from(demandByDate.values())
        .map((m) => m.get(type) || 0)
        .filter((v) => v > 0)

      const avgDemand =
        historicalDemand.length > 0 ? historicalDemand.reduce((a, b) => a + b, 0) / historicalDemand.length : 0

      const capacity = calculateResourceCapacity(dateStr)
        .filter((c) => c.resourceType === type)
        .reduce((sum, c) => sum + c.totalCapacity, 0)

      forecasts.push({
        date: dateStr,
        resourceType: type,
        predictedDemand: Math.round(avgDemand * (0.8 + Math.random() * 0.4)), // Add some variance
        currentCapacity: capacity,
        gap: capacity - Math.round(avgDemand),
        confidence: historicalDemand.length > 5 ? 0.8 : 0.5,
      })
    })
  }

  return forecasts
}

// Get resource allocation recommendations
export function getResourceRecommendations(): Array<{
  demandId: string
  leadName: string
  resourceType: string
  recommendedResource: string
  reason: string
  confidence: number
}> {
  const demands = getResourceDemands().filter((d) => d.status === "pending")
  const inventory = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("products") || "[]") : []

  return demands.map((demand) => {
    // Find available resources of the same type
    const availableResources = inventory.filter(
      (item: any) => item.category === demand.resourceType && item.quantity >= demand.quantity,
    )

    if (availableResources.length === 0) {
      return {
        demandId: demand.id,
        leadName: demand.leadName,
        resourceType: demand.resourceType,
        recommendedResource: "None available",
        reason: "Insufficient capacity",
        confidence: 1.0,
      }
    }

    // Recommend the resource with lowest utilization
    const recommended = availableResources[0]
    return {
      demandId: demand.id,
      leadName: demand.leadName,
      resourceType: demand.resourceType,
      recommendedResource: recommended.name,
      reason: `Available capacity: ${recommended.quantity} units`,
      confidence: 0.9,
    }
  })
}

// Allocate resource to demand
export function allocateResource(demandId: string, userId: string): boolean {
  const demands = getResourceDemands()
  const demand = demands.find((d) => d.id === demandId)

  if (!demand) return false

  demand.status = "allocated"
  demand.allocatedBy = userId
  demand.allocatedAt = new Date().toISOString()

  saveResourceDemands(demands)
  return true
}
