export interface Notification {
  id: string
  tenantId: string
  userId: string
  type: "info" | "success" | "warning" | "error"
  title: string
  message: string
  read: boolean
  actionUrl?: string
  actionLabel?: string
  createdAt: string
}

const STORAGE_KEY = "notifications"

export function getNotifications(tenantId: string, userId: string): Notification[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(`${STORAGE_KEY}_${tenantId}_${userId}`)
  return stored ? JSON.parse(stored) : []
}

export function createNotification(notification: Omit<Notification, "id" | "createdAt">): Notification {
  if (typeof window === "undefined") return { ...notification, id: "", createdAt: "" } as Notification

  const newNotification: Notification = {
    ...notification,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  }

  const notifications = getNotifications(notification.tenantId, notification.userId)
  notifications.unshift(newNotification)

  // Keep only last 100 notifications
  const trimmed = notifications.slice(0, 100)
  localStorage.setItem(`${STORAGE_KEY}_${notification.tenantId}_${notification.userId}`, JSON.stringify(trimmed))

  return newNotification
}

export function markAsRead(tenantId: string, userId: string, notificationId: string): void {
  if (typeof window === "undefined") return

  const notifications = getNotifications(tenantId, userId)
  const updated = notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n))

  localStorage.setItem(`${STORAGE_KEY}_${tenantId}_${userId}`, JSON.stringify(updated))
}

export function markAllAsRead(tenantId: string, userId: string): void {
  if (typeof window === "undefined") return

  const notifications = getNotifications(tenantId, userId)
  const updated = notifications.map((n) => ({ ...n, read: true }))

  localStorage.setItem(`${STORAGE_KEY}_${tenantId}_${userId}`, JSON.stringify(updated))
}

export function deleteNotification(tenantId: string, userId: string, notificationId: string): void {
  if (typeof window === "undefined") return

  const notifications = getNotifications(tenantId, userId)
  const filtered = notifications.filter((n) => n.id !== notificationId)

  localStorage.setItem(`${STORAGE_KEY}_${tenantId}_${userId}`, JSON.stringify(filtered))
}

export function getUnreadCount(tenantId: string, userId: string): number {
  return getNotifications(tenantId, userId).filter((n) => !n.read).length
}
