"use client"

/**
 * Email Template Management Page
 *
 * Allows admins to create, edit, and manage email templates
 * with variable substitution and preview functionality.
 */

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { showToast } from "@/lib/toast"
import { sanitizeInput, sanitizeHtml } from "@/lib/sanitize"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

  getEmailTemplates,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  previewTemplate,
  availableVariables,
  initializeDefaultTemplates,
  type EmailTemplate,
} from "@/lib/email-templates"

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [previewData, setPreviewData] = useState<{ subject: string; body: string } | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
    variables: [] as string[],
  })

  useEffect(() => {
    initializeDefaultTemplates()
    loadTemplates()
  }, [])

  const loadTemplates = () => {
    const loaded = getEmailTemplates()
    setTemplates(loaded)
  }

  const handleCreate = () => {
    setIsCreating(true)
    setFormData({
      name: "",
      subject: "",
      body: "",
      variables: [],
    })
  }

  const handleEdit = (template: EmailTemplate) => {
    setSelectedTemplate(template)
    setIsEditing(true)
    setFormData({
      name: template.name,
      subject: template.subject,
      body: template.body,
      variables: template.variables,
    })
  }

  const handleSave = () => {
    if (!formData.name || !formData.subject || !formData.body) {
      showToast("Please fill in all required fields", "error")
      return
    }

    // Sanitize inputs to prevent XSS
    const sanitizedData = {
      ...formData,
      name: sanitizeInput(formData.name),
      subject: sanitizeInput(formData.subject),
      body: sanitizeInput(formData.body),
    }

    if (isEditing && selectedTemplate) {
      updateEmailTemplate(selectedTemplate.id, sanitizedData)
      showToast("Template updated successfully", "success")
      setIsEditing(false)
      setSelectedTemplate(null)
    } else if (isCreating) {
      createEmailTemplate(sanitizedData)
      showToast("Template created successfully", "success")
      setIsCreating(false)
    }

    loadTemplates()
    resetForm()
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this template?")) {
      deleteEmailTemplate(id)
      showToast("Template deleted successfully", "success")
      loadTemplates()
    }
  }

  const handlePreview = (template: EmailTemplate) => {
    const preview = previewTemplate(template)
    setPreviewData(preview)
  }

  const insertVariable = (variable: string) => {
    setFormData((prev) => ({
      ...prev,
      body: prev.body + `{${variable}}`,
      variables: prev.variables.includes(variable) ? prev.variables : [...prev.variables, variable],
    }))
  }

  const resetForm = () => {
    setFormData({
      name: "",
      subject: "",
      body: "",
      variables: [],
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Email Templates</h1>
          <p className="text-muted-foreground">Manage automated email templates with dynamic variables</p>
        </div>
        <Button onClick={handleCreate}>Create Template</Button>
      </div>

      {/* Templates Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.id} className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{template.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{template.subject}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {template.variables.slice(0, 3).map((variable) => (
                  <Badge key={variable} variant="secondary" className="text-xs">
                    {variable}
                  </Badge>
                ))}
                {template.variables.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{template.variables.length - 3}
                  </Badge>
                )}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handlePreview(template)}>
                  Preview
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleEdit(template)}>
                  Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDelete(template.id)}>
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog
        open={isCreating || isEditing}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreating(false)
            setIsEditing(false)
            setSelectedTemplate(null)
            resetForm()
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Template" : "Create Template"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Template Name */}
            <div>
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Quote Sent"
              />
            </div>

            {/* Subject */}
            <div>
              <Label htmlFor="subject">Email Subject *</Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g., Quote #{quoteNumber} from {companyName}"
              />
            </div>

            {/* Body */}
            <div>
              <Label htmlFor="body">Email Body *</Label>
              <Textarea
                id="body"
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="Enter email body with variables like {customerName}"
                rows={10}
              />
            </div>

            {/* Available Variables */}
            <div>
              <Label>Available Variables</Label>
              <p className="text-sm text-muted-foreground mb-2">Click to insert into email body</p>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border-2 rounded-md">
                {Object.entries(availableVariables).map(([key, description]) => (
                  <Button key={key} size="sm" variant="outline" onClick={() => insertVariable(key)} title={description}>
                    {key}
                  </Button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreating(false)
                  setIsEditing(false)
                  setSelectedTemplate(null)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Template</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewData} onOpenChange={(open) => !open && setPreviewData(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
          </DialogHeader>

          {previewData && (
            <div className="space-y-4">
              <div>
                <Label>Subject:</Label>
                <p className="text-sm font-medium mt-1">{previewData.subject}</p>
              </div>

              <div>
                <Label>Body:</Label>
                <div className="mt-1 p-4 border-2 rounded-md bg-muted/50 whitespace-pre-wrap text-sm">
                  {previewData.body}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setPreviewData(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
