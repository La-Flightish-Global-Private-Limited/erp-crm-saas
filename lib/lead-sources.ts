export type LeadSource =
  | "instagram_ad"
  | "instagram_dm"
  | "instagram_story"
  | "facebook_ad"
  | "facebook_lead_form"
  | "facebook_dm"
  | "facebook_marketplace"
  | "whatsapp_chat"
  | "whatsapp_business"
  | "website_form"
  | "email"
  | "phone_call"
  | "referral"
  | "other"

export interface LeadSourceConfig {
  source: LeadSource
  label: string
  icon: string
  color: string
  autoAssignTo?: string
  autoTags?: string[]
}

export const LEAD_SOURCES: LeadSourceConfig[] = [
  { source: "instagram_ad", label: "Instagram Ad", icon: "📸", color: "bg-pink-500" },
  { source: "instagram_dm", label: "Instagram DM", icon: "💬", color: "bg-purple-500" },
  { source: "instagram_story", label: "Instagram Story", icon: "📱", color: "bg-pink-600" },
  { source: "facebook_ad", label: "Facebook Ad", icon: "📢", color: "bg-blue-600" },
  { source: "facebook_lead_form", label: "Facebook Lead Form", icon: "📋", color: "bg-blue-500" },
  { source: "facebook_dm", label: "Facebook Messenger", icon: "💬", color: "bg-blue-400" },
  { source: "facebook_marketplace", label: "Facebook Marketplace", icon: "🛒", color: "bg-green-600" },
  { source: "whatsapp_chat", label: "WhatsApp Chat", icon: "💚", color: "bg-green-500" },
  { source: "whatsapp_business", label: "WhatsApp Business", icon: "📞", color: "bg-green-600" },
  { source: "website_form", label: "Website Form", icon: "🌐", color: "bg-gray-600" },
  { source: "email", label: "Email", icon: "📧", color: "bg-gray-500" },
  { source: "phone_call", label: "Phone Call", icon: "☎️", color: "bg-gray-600" },
  { source: "referral", label: "Referral", icon: "👥", color: "bg-yellow-500" },
  { source: "other", label: "Other", icon: "📌", color: "bg-gray-400" },
]

export function getLeadSourceConfig(source: LeadSource): LeadSourceConfig {
  return LEAD_SOURCES.find((s) => s.source === source) || LEAD_SOURCES[LEAD_SOURCES.length - 1]
}
