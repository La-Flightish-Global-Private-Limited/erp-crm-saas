"use client"

import { useState } from "react"
import { Plus, X, Edit2, Upload, File, Trash2 } from "lucide-react"

export interface DynamicField {
  id: string
  label: string
  type: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea" | "file"
  required: boolean
  options?: string[]
  value?: any
  editable?: boolean
}

interface DynamicFormProps {
  fields: DynamicField[]
  values: Record<string, any>
  onChange: (values: Record<string, any>) => void
  onFieldsChange?: (fields: DynamicField[]) => void
  allowCustomFields?: boolean
  allowLabelEdit?: boolean
  allowFileUpload?: boolean
}

/**
 * Dynamic Form Component
 * Features:
 * - Editable labels
 * - Add custom fields
 * - File uploads
 * - Drag and drop
 */
export function DynamicForm({
  fields,
  values,
  onChange,
  onFieldsChange,
  allowCustomFields = true,
  allowLabelEdit = true,
  allowFileUpload = true
}: DynamicFormProps) {
  const [editingLabel, setEditingLabel] = useState<string | null>(null)
  const [newFieldLabel, setNewFieldLabel] = useState("")
  const [showAddField, setShowAddField] = useState(false)

  const handleValueChange = (fieldId: string, value: any) => {
    onChange({ ...values, [fieldId]: value })
  }

  const handleLabelEdit = (fieldId: string, newLabel: string) => {
    if (onFieldsChange) {
      const updatedFields = fields.map(f => 
        f.id === fieldId ? { ...f, label: newLabel } : f
      )
      onFieldsChange(updatedFields)
    }
    setEditingLabel(null)
  }

  const handleAddField = (type: DynamicField["type"]) => {
    if (!newFieldLabel.trim() || !onFieldsChange) return

    const newField: DynamicField = {
      id: `custom_${Date.now()}`,
      label: newFieldLabel,
      type,
      required: false,
      editable: true
    }

    onFieldsChange([...fields, newField])
    setNewFieldLabel("")
    setShowAddField(false)
  }

  const handleRemoveField = (fieldId: string) => {
    if (onFieldsChange) {
      onFieldsChange(fields.filter(f => f.id !== fieldId))
      const newValues = { ...values }
      delete newValues[fieldId]
      onChange(newValues)
    }
  }

  const handleFileUpload = (fieldId: string, files: FileList | null) => {
    if (!files || files.length === 0) return

    const fileArray = Array.from(files).map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    }))

    handleValueChange(fieldId, fileArray)
  }

  const renderField = (field: DynamicField) => {
    const inputClass = "w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"

    switch (field.type) {
      case "select":
        return (
          <select
            value={values[field.id] || ""}
            onChange={(e) => handleValueChange(field.id, e.target.value)}
            required={field.required}
            className={inputClass}
          >
            <option value="">Select {field.label}</option>
            {field.options?.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        )

      case "textarea":
        return (
          <textarea
            value={values[field.id] || ""}
            onChange={(e) => handleValueChange(field.id, e.target.value)}
            required={field.required}
            rows={4}
            className={inputClass}
          />
        )

      case "file":
        return (
          <div>
            <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-input rounded-lg bg-background hover:bg-accent cursor-pointer transition-all duration-200">
              <Upload className="w-4 h-4" />
              <span>Click to upload or drag and drop</span>
              <input
                type="file"
                multiple
                onChange={(e) => handleFileUpload(field.id, e.target.files)}
                className="hidden"
              />
            </label>
            {values[field.id] && values[field.id].length > 0 && (
              <div className="mt-2 space-y-2">
                {values[field.id].map((file: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 p-2 border-2 border-border rounded-lg">
                    <File className="w-4 h-4 text-muted-foreground" />
                    <span className="flex-1 text-sm">{file.name}</span>
                    <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>
                    <button
                      type="button"
                      onClick={() => {
                        const newFiles = values[field.id].filter((_: any, i: number) => i !== idx)
                        handleValueChange(field.id, newFiles)
                      }}
                      className="p-1 hover:bg-destructive hover:text-destructive-foreground rounded transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      default:
        return (
          <input
            type={field.type}
            value={values[field.id] || ""}
            onChange={(e) => handleValueChange(field.id, e.target.value)}
            required={field.required}
            className={inputClass}
          />
        )
    }
  }

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.id}>
          <div className="flex items-center gap-2 mb-2">
            {editingLabel === field.id && allowLabelEdit ? (
              <input
                type="text"
                defaultValue={field.label}
                onBlur={(e) => handleLabelEdit(field.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLabelEdit(field.id, e.currentTarget.value)
                  }
                }}
                autoFocus
                className="flex-1 px-2 py-1 text-sm font-medium border-2 border-primary rounded"
              />
            ) : (
              <label className="flex-1 text-sm font-medium text-foreground">
                {field.label} {field.required && <span className="text-destructive">*</span>}
              </label>
            )}
            
            {allowLabelEdit && field.editable !== false && (
              <button
                type="button"
                onClick={() => setEditingLabel(field.id)}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                title="Edit label"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            )}
            
            {field.editable && (
              <button
                type="button"
                onClick={() => handleRemoveField(field.id)}
                className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                title="Remove field"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          {renderField(field)}
        </div>
      ))}

      {allowCustomFields && onFieldsChange && (
        <div className="pt-4 border-t-2 border-border">
          {showAddField ? (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Enter field label..."
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                className="w-full px-3 py-2 border-2 border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => handleAddField("text")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Text</button>
                <button type="button" onClick={() => handleAddField("email")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Email</button>
                <button type="button" onClick={() => handleAddField("tel")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Phone</button>
                <button type="button" onClick={() => handleAddField("number")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Number</button>
                <button type="button" onClick={() => handleAddField("date")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Date</button>
                <button type="button" onClick={() => handleAddField("textarea")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">Textarea</button>
                {allowFileUpload && (
                  <button type="button" onClick={() => handleAddField("file")} className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">File Upload</button>
                )}
                <button type="button" onClick={() => { setShowAddField(false); setNewFieldLabel("") }} className="px-3 py-1 text-sm bg-muted text-foreground rounded hover:bg-muted/80 transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddField(true)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-input rounded-lg text-muted-foreground hover:text-foreground hover:border-primary transition-all duration-200 w-full justify-center"
            >
              <Plus className="w-4 h-4" />
              Add Custom Field
            </button>
          )}
        </div>
      )}
    </div>
  )
}
