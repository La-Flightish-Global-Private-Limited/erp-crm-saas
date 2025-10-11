"use client"

import type React from "react"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"

import {
  parseCSVToModuleConfig,
  generateCSVTemplate,
  getModuleConfigs,
  saveModuleConfig,
  deleteModuleConfig,
  type ModuleConfig,
} from "@/lib/csv-config"
import { sanitizeInput } from "@/lib/sanitize"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function ModulesPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [modules, setModules] = useState<ModuleConfig[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingModule, setEditingModule] = useState<ModuleConfig | null>(null)
  const [formData, setFormData] = useState({ name: "", label: "", description: "" })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadModules()
  }, [router])

  const loadModules = () => {
    const configs = getModuleConfigs()
    setModules(configs)
  }

  const handleUploadCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const config = parseCSVToModuleConfig(content)

      if (config) {
        setEditingModule(config)
        setFormData({
          name: config.name,
          label: config.label,
          description: config.description,
        })
        setModalVisible(true)
      } else {
        alert("Failed to parse CSV file")
      }
    }
    reader.readAsText(file)
  }

  const handleDownloadTemplate = () => {
    const template = generateCSVTemplate()
    const blob = new Blob([template], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "module-template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleSaveModule = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingModule) {
      const updatedModule = {
        ...editingModule,
        name: sanitizeInput(formData.name),
        label: sanitizeInput(formData.label),
        description: sanitizeInput(formData.description),
      }
      saveModuleConfig(updatedModule)
      alert("Module saved successfully")
      setModalVisible(false)
      loadModules()
    }
  }

  const handleDeleteModule = (moduleId: string) => {
    if (confirm("Are you sure you want to delete this module?")) {
      deleteModuleConfig(moduleId)
      alert("Module deleted successfully")
      loadModules()
    }
  }

  const handleViewModule = (module: ModuleConfig) => {
    router.push(`/dashboard/modules/${module.id}`)
  }

  if (!currentUser) return null

  return (
    <div><div className="mb-8 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Module Configuration</h2>
          <p className="text-foreground/70 text-lg">Create and manage dynamic modules using CSV configuration files</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 px-5 py-2.5 border border-2-input rounded-lg text-foreground hover:bg-accent font-semibold transition-all shadow-sm hover:shadow-md"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download Template
          </button>
          {userHasPermission(currentUser, Permission.MANAGE_SETTINGS) && (
            <label className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 cursor-pointer font-semibold shadow-sm transition-all hover:shadow-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              Upload CSV
              <input type="file" accept=".csv" onChange={handleUploadCSV} className="hidden" />
            </label>
          )}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border-2 shadow-sm overflow-hidden">
        {modules.length === 0 ? (
          <div className="p-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No modules configured yet</h3>
            <p className="text-foreground/70 mb-6 max-w-md mx-auto">
              Upload a CSV file to create your first dynamic module and start customizing your application
            </p>
            {userHasPermission(currentUser, Permission.MANAGE_SETTINGS) && (
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 cursor-pointer font-semibold shadow-sm transition-all hover:shadow-md">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                Upload Your First Module
                <input type="file" accept=".csv" onChange={handleUploadCSV} className="hidden" />
              </label>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border-2">
            {modules.map((module) => (
              <div key={module.id} className="p-6 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                          />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-foreground">{module.label}</h3>
                    </div>
                    <p className="text-foreground/70 mb-4 leading-relaxed">{module.description}</p>
                    <div className="flex gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        {module.fields.length} fields
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-muted text-foreground/80 font-medium">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        Created {new Date(module.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleViewModule(module)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-accent rounded-lg font-semibold transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      View
                    </button>
                    {userHasPermission(currentUser, Permission.MANAGE_SETTINGS) && (
                      <button
                        onClick={() => handleDeleteModule(module.id)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg font-semibold transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border-2 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c-.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Configure Module</h2>
            </div>

            <form onSubmit={handleSaveModule} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Module Name (Internal) <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., customer_contacts"
                  required
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
                <p className="text-sm text-foreground/60 mt-1">Used internally for identification</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Display Label <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  placeholder="e.g., Customer Contacts"
                  required
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all"
                />
                <p className="text-sm text-foreground/60 mt-1">Shown to users in the interface</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Description <span className="text-destructive">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this module"
                  required
                  rows={3}
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-2-transparent transition-all resize-none"
                />
                <p className="text-sm text-foreground/60 mt-1">Help users understand the module's purpose</p>
              </div>

              {editingModule && (
                <div className="bg-muted/50 rounded-lg p-4 border border-border-2">
                  <p className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Fields Preview ({editingModule.fields.length} fields)
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {editingModule.fields.map((field) => (
                      <div key={field.name} className="flex items-center gap-3 text-sm bg-card p-3 rounded-lg">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs bg-primary/10 text-primary font-semibold">
                          {field.type}
                        </span>
                        <span className="text-foreground font-medium">{field.label}</span>
                        {field.required && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-destructive/10 text-destructive font-semibold">
                            Required
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-border-2">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-6 py-2.5 border border-2-input rounded-lg text-foreground hover:bg-accent font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-semibold shadow-sm transition-all hover:shadow-md"
                >
                  Save Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
