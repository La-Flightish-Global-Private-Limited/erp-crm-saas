export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show"
export type BookingType = "tour" | "accommodation" | "transport" | "activity" | "package"

export interface BookingResource {
  id: string
  name: string
  type: "guide" | "vehicle" | "equipment" | "venue"
  capacity: number
  available: boolean
}

export interface BookingPackage {
  id: string
  name: string
  description: string
  type: BookingType
  duration: number
  durationUnit: "hours" | "days"
  price: number
  currency: string
  capacity: number
  resources: string[]
  inclusions: string[]
  exclusions: string[]
  images: string[]
  active: boolean
  tenantId: string
}

export interface Booking {
  id: string
  packageId: string
  packageName: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  startDate: string
  endDate: string
  participants: number
  status: BookingStatus
  totalAmount: number
  paidAmount: number
  paymentStatus: "unpaid" | "partial" | "paid" | "refunded"
  resources: string[]
  notes: string
  createdAt: string
  updatedAt: string
  tenantId: string
}

const PACKAGES_KEY = "erp_booking_packages"
const BOOKINGS_KEY = "erp_bookings"
const RESOURCES_KEY = "erp_booking_resources"

export function getPackages(tenantId: string): BookingPackage[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(PACKAGES_KEY)
  if (!data) return []
  const all = JSON.parse(data) as BookingPackage[]
  return all.filter((p) => p.tenantId === tenantId)
}

export function savePackage(pkg: BookingPackage): void {
  if (typeof window === "undefined") return
  const packages = JSON.parse(localStorage.getItem(PACKAGES_KEY) || "[]") as BookingPackage[]
  const index = packages.findIndex((p) => p.id === pkg.id)
  if (index !== -1) {
    packages[index] = pkg
  } else {
    packages.push(pkg)
  }
  localStorage.setItem(PACKAGES_KEY, JSON.stringify(packages))
}

export function deletePackage(id: string): void {
  if (typeof window === "undefined") return
  const packages = JSON.parse(localStorage.getItem(PACKAGES_KEY) || "[]") as BookingPackage[]
  const filtered = packages.filter((p) => p.id !== id)
  localStorage.setItem(PACKAGES_KEY, JSON.stringify(filtered))
}

export function getBookings(tenantId: string): Booking[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(BOOKINGS_KEY)
  if (!data) return []
  const all = JSON.parse(data) as Booking[]
  return all.filter((b) => b.tenantId === tenantId)
}

export function saveBooking(booking: Booking): void {
  if (typeof window === "undefined") return
  const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]") as Booking[]
  const index = bookings.findIndex((b) => b.id === booking.id)
  if (index !== -1) {
    bookings[index] = booking
  } else {
    bookings.push(booking)
  }
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
}

export function deleteBooking(id: string): void {
  if (typeof window === "undefined") return
  const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]") as Booking[]
  const filtered = bookings.filter((b) => b.id !== id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(filtered))
}

export function getResources(tenantId: string): BookingResource[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(RESOURCES_KEY)
  if (!data) return []
  const all = JSON.parse(data) as BookingResource[]
  return all.filter((r: any) => r.tenantId === tenantId)
}

export function saveResource(resource: BookingResource & { tenantId: string }): void {
  if (typeof window === "undefined") return
  const resources = JSON.parse(localStorage.getItem(RESOURCES_KEY) || "[]") as (BookingResource & {
    tenantId: string
  })[]
  const index = resources.findIndex((r) => r.id === resource.id)
  if (index !== -1) {
    resources[index] = resource
  } else {
    resources.push(resource)
  }
  localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources))
}

export function checkAvailability(
  packageId: string,
  startDate: string,
  endDate: string,
  participants: number,
  tenantId: string,
): { available: boolean; message: string } {
  const bookings = getBookings(tenantId)
  const pkg = getPackages(tenantId).find((p) => p.id === packageId)

  if (!pkg) {
    return { available: false, message: "Package not found" }
  }

  if (participants > pkg.capacity) {
    return { available: false, message: `Maximum capacity is ${pkg.capacity} participants` }
  }

  const conflictingBookings = bookings.filter(
    (b) =>
      b.packageId === packageId &&
      b.status !== "cancelled" &&
      ((new Date(startDate) >= new Date(b.startDate) && new Date(startDate) <= new Date(b.endDate)) ||
        (new Date(endDate) >= new Date(b.startDate) && new Date(endDate) <= new Date(b.endDate))),
  )

  const totalParticipants = conflictingBookings.reduce((sum, b) => sum + b.participants, 0) + participants

  if (totalParticipants > pkg.capacity) {
    return {
      available: false,
      message: `Only ${pkg.capacity - conflictingBookings.reduce((sum, b) => sum + b.participants, 0)} spots available for these dates`,
    }
  }

  return { available: true, message: "Available" }
}

export function calculateBookingAmount(packageId: string, participants: number, tenantId: string): number {
  const pkg = getPackages(tenantId).find((p) => p.id === packageId)
  if (!pkg) return 0
  return pkg.price * participants
}
