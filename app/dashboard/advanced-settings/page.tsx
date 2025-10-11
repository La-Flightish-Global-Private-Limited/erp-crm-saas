"use client"

import type React from "react"


import { useState, useEffect } from "react"
import { sanitizeInput } from "@/lib/sanitize"
import { getConfigService, type ConfigCategory, type ConfigEntry, configSchemas } from "@/lib/configuration-service"
import { showToast } from "@/lib/toast"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
import {
  Settings,
  Building2,
  CreditCard,
  Shield,
  Plug,
  Palette,
  CheckCircle2,
  Flag,
  Download,
  Upload,
  FileJson,
} from "lucide-react"

export default function AdvancedSettingsPage() {
  const [activeCategory, setActiveCategory] = useState<ConfigCategory>("company")
  const [configs, setConfigs] = useState<ConfigEntry[]>([])
  const [editedValues, setEditedValues] = useState<Record<string, any>>({})
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({})
  const [showImportExport, setShowImportExport] = useState(false)
  const [importData, setImportData] = useState("")
  const [exportData, setExportData] = useState("")
  const configService = getConfigService()

  // Load configurations on mount
  useEffect(() => {
    loadConfigs()
  }, [activeCategory])

  const loadConfigs = () => {
    const categoryConfigs = configService.getByCategory(activeCategory)
    setConfigs(categoryConfigs)

    // Initialize edited values with current values
    const values: Record<string, any> = {}
    categoryConfigs.forEach((config) => {
      values[config.key] = config.value
    })
    setEditedValues(values)
  }

  const handleValueChange = (key: string, value: any) => {
    setEditedValues((prev) => ({ ...prev, [key]: value }))

    // Validate on change
    const validation = configService.validate(key, value)
    if (!validation.valid) {
      setValidationErrors((prev) => ({ ...prev, [key]: validation.errors }))
    } else {
      setValidationErrors((prev) => {
        const updated = { ...prev }
        delete updated[key]
        return updated
      })
    }
  }

  const handleSave = () => {
    let hasErrors = false
    const errors: Record<string, string[]> = {}

    // Validate all changes
    Object.entries(editedValues).forEach(([key, value]) => {
      const validation = configService.validate(key, value)
      if (!validation.valid) {
        errors[key] = validation.errors
        hasErrors = true
      }
    })

    if (hasErrors) {
      setValidationErrors(errors)
      showToast({
        type: "error",
        title: "Validation Failed",
        message: "Please fix the errors before saving.",
      })
      return
    }

    // Save all changes
    Object.entries(editedValues).forEach(([key, value]) => {
      configService.set(key, value, "global", undefined, undefined, "admin")
    })

    loadConfigs()
    showToast({
      type: "success",
      title: "Settings Saved",
      message: "Your configuration has been saved successfully.",
    })
  }

  const handleReset = () => {
    loadConfigs()
    setValidationErrors({})
    showToast({
      type: "info",
      title: "Changes Discarded",
      message: "All unsaved changes have been discarded.",
    })
  }

  const handleExport = () => {
    const data = configService.export("global")
    setExportData(data)
    setShowImportExport(true)

    // Download as file
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `config-export-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    showToast("success", "Configuration exported successfully")
  }

  const handleImport = () => {
    if (!importData.trim()) {
      showToast("error", "Please paste configuration JSON data")
      return
    }

    const result = configService.import(importData, "admin")

    if (result.success) {
      showToast("success", "Configuration imported successfully")
      setImportData("")
      setShowImportExport(false)
      loadConfigs()
    } else {
      showToast("error", "Import failed", result.errors.join("\n"))
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setImportData(content)
    }
    reader.readAsText(file)
  }

  const categories = [
    {
      id: "company" as ConfigCategory,
      label: "Company",
      icon: Building2,
      description: "Company information and settings",
    },
    {
      id: "billing" as ConfigCategory,
      label: "Billing",
      icon: CreditCard,
      description: "Payment and invoicing settings",
    },
    { id: "security" as ConfigCategory, label: "Security", icon: Shield, description: "Security and authentication" },
    {
      id: "integrations" as ConfigCategory,
      label: "Integrations",
      icon: Plug,
      description: "Third-party integrations",
    },
    { id: "ui" as ConfigCategory, label: "UI/UX", icon: Palette, description: "User interface preferences" },
    {
      id: "data_validation" as ConfigCategory,
      label: "Data Validation",
      icon: CheckCircle2,
      description: "Data validation rules",
    },
    { id: "features" as ConfigCategory, label: "Features", icon: Flag, description: "Feature flags and limits" },
  ]

  const renderConfigInput = (config: ConfigEntry) => {
    const schema = configSchemas.find((s) => s.key === config.key)
    if (!schema) return null

    const value = editedValues[config.key] ?? config.value
    const errors = validationErrors[config.key]

    switch (schema.type) {
      case "boolean":
        return (
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="text-sm font-medium text-foreground">{schema.description}</label>
              {errors && (
                <div className="text-xs text-red-500 mt-1">
                  {errors.map((error, i) => (
                    <div key={i}>{sanitizeInput(String(error))}</div>
                  ))}
                </div>
              )}
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => handleValueChange(config.key, e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border-2 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        )

      case "number":
        return (
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{schema.description}</label>
            <input
              type="number"
              value={value}
              onChange={(e) => handleValueChange(config.key, Number.parseFloat(e.target.value))}
              min={schema.min}
              max={schema.max}
              className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                errors ? "border-red-500" : "border-input"
              }`}
            />
            {schema.min !== undefined && schema.max !== undefined && (
              <p className="text-xs text-muted-foreground mt-1">
                Range: {schema.min} - {schema.max}
              </p>
            )}
            {errors && (
              <div className="text-xs text-red-500 mt-1">
                {errors.map((error, i) => (
                  <div key={i}>{sanitizeInput(String(error))}</div>
                ))}
              </div>
            )}
          </div>
        )

      case "string":
        if (schema.allowedValues) {
          return (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">{schema.description}</label>
              <select
                value={value}
                onChange={(e) => handleValueChange(config.key, e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                  errors ? "border-red-500" : "border-input"
                }`}
              >
                {schema.allowedValues.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors && (
                <div className="text-xs text-red-500 mt-1">
                  {errors.map((error, i) => (
                    <div key={i}>{sanitizeInput(String(error))}</div>
                  ))}
                </div>
              )}
            </div>
          )
        }

        return (
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{schema.description}</label>
            <input
              type={schema.isSecret ? "password" : "text"}
              value={value}
              onChange={(e) => handleValueChange(config.key, e.target.value)}
              placeholder={schema.default}
              className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                errors ? "border-red-500" : "border-input"
              }`}
            />
            {schema.regex && <p className="text-xs text-muted-foreground mt-1">Format: {schema.regex.toString()}</p>}
            {errors && (
              <div className="text-xs text-red-500 mt-1">
                {errors.map((error, i) => (
                  <div key={i}>{sanitizeInput(String(error))}</div>
                ))}
              </div>
            )}
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Advanced Settings</h1>
          <p className="text-foreground/70 mt-2">
            Configure system-wide settings with validation and hierarchical configuration support.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={() => setShowImportExport(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {showImportExport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <FileJson className="h-6 w-6" />
                  Import/Export Configuration
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowImportExport(false)}>
                  ✕
                </Button>
              </div>

              <div className="space-y-4">
                {/* Export Section */}
                {exportData && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Exported Configuration</h3>
                    <Textarea value={exportData} readOnly rows={10} className="font-mono text-xs" />
                    <p className="text-sm text-muted-foreground mt-2">
                      Configuration has been downloaded. You can also copy it from above.
                    </p>
                  </div>
                )}

                {/* Import Section */}
                <div>
                  <h3 className="text-lg font-semibold mb-2">Import Configuration</h3>
                  <div className="mb-3">
                    <label className="block text-sm font-medium mb-2">Upload JSON File</label>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="block w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-2-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Or Paste JSON Data</label>
                    <Textarea
                      value={importData}
                      onChange={(e) => setImportData(e.target.value)}
                      placeholder='{"version": "1.0", "configurations": [...]}'
                      rows={10}
                      className="font-mono text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setImportData("")
                        setExportData("")
                        setShowImportExport(false)
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleImport} disabled={!importData.trim()}>
                      <Upload className="h-4 w-4 mr-2" />
                      Import Configuration
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0">
          <Card className="p-4">
            <div className="space-y-1">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      activeCategory === category.id
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/70 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <div className="text-left">
                      <div className="text-sm font-medium">{category.label}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <Card className="p-6">
            {/* Category Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {categories.find((c) => c.id === activeCategory)?.label}
              </h2>
              <p className="text-foreground/70 mt-1">{categories.find((c) => c.id === activeCategory)?.description}</p>
            </div>

            {/* Configuration Fields */}
            <div className="space-y-6">
              {configs.length === 0 ? (
                <div className="text-center py-12 text-foreground/70">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No configurations available for this category.</p>
                </div>
              ) : (
                configs.map((config) => (
                  <div key={config.key} className="pb-6 border-b border-border last:border-2-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-sm font-mono text-foreground/70">{config.key}</h3>
                        {config.isSecret && (
                          <span className="inline-block px-2 py-0.5 text-xs bg-yellow-500/10 text-yellow-600 rounded mt-1">
                            Sensitive
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-foreground/50 capitalize">{config.scope}</span>
                    </div>
                    {renderConfigInput(config)}
                  </div>
                ))
              )}
            </div>

            {/* Action Buttons */}
            {configs.length > 0 && (
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border-2">
                <Button variant="outline" onClick={handleReset}>
                  Reset Changes
                </Button>
                <Button onClick={handleSave}>Save Configuration</Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
