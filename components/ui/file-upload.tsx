"use client"

import { useState, useRef } from "react"
import { Upload, File, X, Image, FileText, Download } from "lucide-react"

export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  url: string
  uploadedAt: string
}

interface FileUploadProps {
  value?: UploadedFile[]
  onChange: (files: UploadedFile[]) => void
  maxFiles?: number
  maxSize?: number // in MB
  accept?: string
  multiple?: boolean
  showPreview?: boolean
}

/**
 * File Upload Component
 * Features:
 * - Drag and drop
 * - Multiple files
 * - File preview
 * - Size validation
 * - Type validation
 */
export function FileUpload({
  value = [],
  onChange,
  maxFiles = 10,
  maxSize = 10,
  accept = "*",
  multiple = true,
  showPreview = true
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files) return

    const newFiles: UploadedFile[] = []
    const maxSizeBytes = maxSize * 1024 * 1024

    Array.from(files).forEach((file) => {
      // Validate size
      if (file.size > maxSizeBytes) {
        alert(`File ${file.name} is too large. Max size is ${maxSize}MB`)
        return
      }

      // Validate count
      if (value.length + newFiles.length >= maxFiles) {
        alert(`Maximum ${maxFiles} files allowed`)
        return
      }

      newFiles.push({
        id: `${Date.now()}_${Math.random()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString()
      })
    })

    onChange([...value, ...newFiles])
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleRemove = (id: string) => {
    onChange(value.filter(f => f.id !== id))
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <Image className="w-4 h-4" />
    if (type.includes("pdf")) return <FileText className="w-4 h-4" />
    return <File className="w-4 h-4" />
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? "border-primary bg-primary/10"
            : "border-border hover:border-primary hover:bg-accent"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        
        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground mb-1">
          Click to upload or drag and drop
        </p>
        <p className="text-xs text-muted-foreground">
          {accept === "*" ? "Any file type" : accept} (Max {maxSize}MB per file, {maxFiles} files max)
        </p>
      </div>

      {/* File List */}
      {value.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            Uploaded Files ({value.length}/{maxFiles})
          </p>
          <div className="space-y-2">
            {value.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-3 p-3 border-2 border-border rounded-lg bg-card hover:border-primary transition-all duration-200"
              >
                {showPreview && file.type.startsWith("image/") ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                ) : (
                  <div className="w-12 h-12 flex items-center justify-center bg-muted rounded">
                    {getFileIcon(file.type)}
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatSize(file.size)} • {new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={file.url}
                    download={file.name}
                    className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                    title="Download"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleRemove(file.id)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
