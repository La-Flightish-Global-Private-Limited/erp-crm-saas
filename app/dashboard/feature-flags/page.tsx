"use client"

/**
 * Feature Flags Management Page
 *
 * Allows administrators to manage feature flags for gradual rollouts,
 * A/B testing, and feature toggling across the application.
 *
 * Developer Notes:
 * - Feature flags are stored in the configuration service
 * - Changes are validated and logged for audit trails
 * - Supports boolean flags and numeric limits
 */

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { getConfigService, configSchemas } from "@/lib/configuration-service"
import { showToast } from "@/lib/toast"
import { sanitizeInput } from "@/lib/sanitize"
import { Flag, Save, RotateCcw, Info } from "lucide-react"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load feature flags on mount
  useEffect(() => {
    loadFlags()
  }, [])

  const loadFlags = () => {
    setLoading(true)
    const configService = getConfigService()

    // Get all feature flag configurations
    const featureSchemas = configSchemas.filter((s) => s.category === "features")
    const flagValues: Record<string, any> = {}

    featureSchemas.forEach((schema) => {
      flagValues[schema.key] = configService.get(schema.key)
    })

    setFlags(flagValues)
    setLoading(false)
  }

  const handleToggle = (key: string, value: boolean) => {
    setFlags((prev) => ({ ...prev, [key]: value }))
  }

  const handleNumberChange = (key: string, value: string) => {
    const numValue = Number.parseInt(value, 10)
    if (!isNaN(numValue)) {
      setFlags((prev) => ({ ...prev, [key]: numValue }))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    const configService = getConfigService()
    const errors: string[] = []

    // Save each flag
    Object.entries(flags).forEach(([key, value]) => {
      const result = configService.set(key, value, "global", undefined, undefined, "admin")
      if (!result.valid) {
        errors.push(`${key}: ${result.errors.join(", ")}`)
      }
    })

    setSaving(false)

    if (errors.length > 0) {
      showToast("error", "Validation Errors", errors.join("\n"))
    } else {
      showToast("success", "Feature flags updated successfully")
      loadFlags()
    }
  }

  const handleReset = () => {
    loadFlags()
    showToast("info", "Changes discarded")
  }

  const getSchema = (key: string) => {
    return configSchemas.find((s) => s.key === key)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-2-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading feature flags...</p>
        </div>
      </div>
    )
  }

  const featureSchemas = configSchemas.filter((s) => s.category === "features")
  const booleanFlags = featureSchemas.filter((s) => s.type === "boolean")
  const numericFlags = featureSchemas.filter((s) => s.type === "number")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Feature Flags</h1>
          <p className="text-muted-foreground mt-1">Manage feature toggles and gradual rollouts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} disabled={saving}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-2-blue-800">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900 dark:text-blue-100">
              <p className="font-medium mb-1">About Feature Flags</p>
              <p className="text-blue-700 dark:text-blue-300">
                Feature flags allow you to enable or disable features without deploying new code. Use them for gradual
                rollouts, A/B testing, and controlling access to premium features.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Boolean Feature Flags */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5" />
            Feature Toggles
          </CardTitle>
          <CardDescription>Enable or disable features across the application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {booleanFlags.map((schema) => {
            const isEnabled = flags[schema.key] === true

            return (
              <div
                key={schema.key}
                className="flex items-start justify-between gap-4 pb-6 border-b last:border-2-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Label htmlFor={schema.key} className="text-base font-medium cursor-pointer">
                      {sanitizeInput(
                        schema.key
                          .split(".")
                          .pop()
                          ?.replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase()) || ""
                      )}
                    </Label>
                    <Badge variant={isEnabled ? "default" : "secondary"} className="text-xs">
                      {isEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{schema.description}</p>
                </div>
                <Switch
                  id={schema.key}
                  checked={isEnabled}
                  onCheckedChange={(checked) => handleToggle(schema.key, checked)}
                />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Numeric Feature Limits */}
      <Card>
        <CardHeader>
          <CardTitle>Feature Limits</CardTitle>
          <CardDescription>Configure numeric limits and quotas for features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {numericFlags.map((schema) => {
            const value = flags[schema.key]

            return (
              <div key={schema.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={schema.key} className="text-base font-medium">
                    {sanitizeInput(
                      schema.key
                        .split(".")
                        .pop()
                        ?.replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase()) || ""
                    )}
                  </Label>
                  <Badge variant="outline" className="text-xs">
                    Current: {value}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{schema.description}</p>
                <div className="flex items-center gap-4">
                  <Input
                    id={schema.key}
                    type="number"
                    value={value}
                    onChange={(e) => handleNumberChange(schema.key, e.target.value)}
                    min={schema.min}
                    max={schema.max}
                    className="max-w-xs"
                  />
                  {schema.min !== undefined && schema.max !== undefined && (
                    <span className="text-sm text-muted-foreground">
                      Range: {schema.min} - {schema.max}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
