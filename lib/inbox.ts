export type MessageChannel = "whatsapp" | "instagram" | "facebook" | "email" | "sms"
export type MessageStatus = "unread" | "read" | "replied" | "archived"
export type MessagePriority = "low" | "normal" | "high" | "urgent"

export interface Message {
  id: string
  channel: MessageChannel
  from: string
  fromName: string
  to: string
  subject?: string
  body: string
  timestamp: string
  status: MessageStatus
  priority: MessagePriority
  assignedTo?: string
  contactId?: string
  leadId?: string
  tags: string[]
  attachments?: Array<{
    name: string
    url: string
    type: string
  }>
  threadId?: string
  tenantId: string
}

export interface MessageThread {
  id: string
  channel: MessageChannel
  participants: string[]
  lastMessage: Message
  messageCount: number
  unreadCount: number
  status: MessageStatus
}

const STORAGE_KEY = "erp_messages"
const THREADS_KEY = "erp_message_threads"

export function getMessages(tenantId: string): Message[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return []
  const allMessages = JSON.parse(data) as Message[]
  return allMessages.filter((m) => m.tenantId === tenantId)
}

export function getMessageThreads(tenantId: string): MessageThread[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(THREADS_KEY)
  if (!data) return []
  const allThreads = JSON.parse(data) as MessageThread[]
  return allThreads.filter((t) => t.lastMessage.tenantId === tenantId)
}

export function saveMessage(message: Message): void {
  if (typeof window === "undefined") return
  const messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as Message[]
  messages.push(message)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))

  // Update or create thread
  updateThread(message)
}

export function updateMessage(id: string, updates: Partial<Message>): void {
  if (typeof window === "undefined") return
  const messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as Message[]
  const index = messages.findIndex((m) => m.id === id)
  if (index !== -1) {
    messages[index] = { ...messages[index], ...updates }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }
}

export function deleteMessage(id: string): void {
  if (typeof window === "undefined") return
  const messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as Message[]
  const filtered = messages.filter((m) => m.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

function updateThread(message: Message): void {
  if (typeof window === "undefined") return
  const threads = JSON.parse(localStorage.getItem(THREADS_KEY) || "[]") as MessageThread[]
  const threadId = message.threadId || message.id
  const existingIndex = threads.findIndex((t) => t.id === threadId)

  if (existingIndex !== -1) {
    threads[existingIndex].lastMessage = message
    threads[existingIndex].messageCount++
    if (message.status === "unread") {
      threads[existingIndex].unreadCount++
    }
  } else {
    threads.push({
      id: threadId,
      channel: message.channel,
      participants: [message.from, message.to],
      lastMessage: message,
      messageCount: 1,
      unreadCount: message.status === "unread" ? 1 : 0,
      status: message.status,
    })
  }

  localStorage.setItem(THREADS_KEY, JSON.stringify(threads))
}

export function getChannelIcon(channel: MessageChannel): string {
  const icons: Record<MessageChannel, string> = {
    whatsapp: "💬",
    instagram: "📷",
    facebook: "👥",
    email: "✉️",
    sms: "📱",
  }
  return icons[channel]
}

export function getChannelColor(channel: MessageChannel): string {
  const colors: Record<MessageChannel, string> = {
    whatsapp: "bg-green-500",
    instagram: "bg-pink-500",
    facebook: "bg-blue-500",
    email: "bg-gray-500",
    sms: "bg-purple-500",
  }
  return colors[channel]
}

export function getPriorityColor(priority: MessagePriority): string {
  const colors: Record<MessagePriority, string> = {
    low: "text-gray-500",
    normal: "text-blue-500",
    high: "text-orange-500",
    urgent: "text-red-500",
  }
  return colors[priority]
}
