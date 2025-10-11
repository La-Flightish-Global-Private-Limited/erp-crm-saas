"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { showToast } from "@/lib/toast"
import {

  getAvailableNotificationEvents,
  type NotificationPreference,
  type NotificationChannel,
} from "@/lib/communication-settings"
import { getCurrentUser, type User } from "@/lib/auth"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function NotificationPreferencesPage() {
  const [user, setUser] = useState<User | null>(null)
  const [preferences, setPreferences] = useState<NotificationPreference[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      window.location.href = "/auth/login"
      return
    }
    
    setUser(currentUser)

    // Always create default preferences for demo
    const events = getAvailableNotificationEvents()
    const defaultPrefs = events.map(event => ({
      userId: currentUser.id,
      eventType: event,
      channels: { email: true, sms: false, inApp: true, push: false },
      frequency: "immediate" as const,
      enabled: true
    }))
    setPreferences(defaultPrefs)
    setLoading(false)
  }, [])

  const handleSave = () => {
    if (user) {
      localStorage.setItem(`notification_prefs_${user.id}`, JSON.stringify(preferences))
      showToast("Notification preferences saved successfully", "success")
    }
  }

  const updatePreference = (eventType: string, field: keyof NotificationPreference, value: any) => {
    setPreferences((prev) => prev.map((pref) => (pref.eventType === eventType ? { ...pref, [field]: value } : pref)))
  }

  const updateChannel = (eventType: string, channel: keyof NotificationChannel, value: boolean) => {
    setPreferences((prev) =>
      prev.map((pref) =>
        pref.eventType === eventType
          ? {
              ...pref,
              channels: { ...pref.channels, [channel]: value },
            }
          : pref,
      ),
    )
  }

  const formatEventName = (event: string) => {
    return event
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  const groupedPreferences = preferences.reduce(
    (acc, pref) => {
      const category = pref.eventType.includes("quote")
        ? "Quotes"
        : pref.eventType.includes("invoice") || pref.eventType.includes("payment")
          ? "Finance"
          : pref.eventType.includes("order")
            ? "Orders"
            : pref.eventType.includes("lead") || pref.eventType.includes("deal")
              ? "CRM"
              : pref.eventType.includes("vendor") || pref.eventType.includes("purchase")
                ? "Procurement"
                : "System"

      if (!acc[category]) acc[category] = []
      acc[category].push(pref)
      return acc
    },
    {} as Record<string, NotificationPreference[]>,
  )

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notification Preferences</h1>
        <p className="text-muted-foreground">Manage how and when you receive notifications</p>
      </div>

      <div className="space-y-6">
        {Object.keys(groupedPreferences).length === 0 ? (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">Loading notification preferences...</p>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedPreferences).map(([category, prefs]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle>{category} Notifications</CardTitle>
                <CardDescription>Configure notifications for {category.toLowerCase()} events</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {prefs.map((pref) => (
                  <div key={pref.eventType} className="border-2 rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="font-medium">{formatEventName(pref.eventType)}</div>
                        <div className="text-sm text-muted-foreground">Receive notifications when this event occurs</div>
                      </div>
                      <Switch
                        checked={pref.enabled}
                        onCheckedChange={(checked) => updatePreference(pref.eventType, "enabled", checked)}
                      />
                    </div>

                    {pref.enabled && (
                      <div className="grid gap-4 md:grid-cols-2 pt-2 border-2-t">
                        <div className="space-y-3">
                          <Label className="text-sm font-medium">Notification Channels</Label>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor={`${pref.eventType}-email`} className="text-sm font-normal">
                                Email
                              </Label>
                              <Switch
                                id={`${pref.eventType}-email`}
                                checked={pref.channels.email}
                                onCheckedChange={(checked) => updateChannel(pref.eventType, "email", checked)}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor={`${pref.eventType}-sms`} className="text-sm font-normal">
                                SMS
                              </Label>
                              <Switch
                                id={`${pref.eventType}-sms`}
                                checked={pref.channels.sms}
                                onCheckedChange={(checked) => updateChannel(pref.eventType, "sms", checked)}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor={`${pref.eventType}-inApp`} className="text-sm font-normal">
                                In-App
                              </Label>
                              <Switch
                                id={`${pref.eventType}-inApp`}
                                checked={pref.channels.inApp}
                                onCheckedChange={(checked) => updateChannel(pref.eventType, "inApp", checked)}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor={`${pref.eventType}-push`} className="text-sm font-normal">
                                Push
                              </Label>
                              <Switch
                                id={`${pref.eventType}-push`}
                                checked={pref.channels.push}
                                onCheckedChange={(checked) => updateChannel(pref.eventType, "push", checked)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`${pref.eventType}-frequency`} className="text-sm font-medium">
                            Frequency
                          </Label>
                          <Select
                            value={pref.frequency}
                            onValueChange={(value: any) => updatePreference(pref.eventType, "frequency", value)}
                          >
                            <SelectTrigger id={`${pref.eventType}-frequency`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="immediate">Immediate</SelectItem>
                              <SelectItem value="daily_digest">Daily Digest</SelectItem>
                              <SelectItem value="weekly_digest">Weekly Digest</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            {pref.frequency === "immediate"
                              ? "Receive notifications as they happen"
                              : pref.frequency === "daily_digest"
                                ? "Receive a daily summary of notifications"
                                : "Receive a weekly summary of notifications"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
          Save Preferences
        </Button>
      </div>
    </div>
  )
}
