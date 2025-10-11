"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


interface VendorSegment {
  id: string
  name: string
  description: string
  criteria: {
    minSpend?: number
    maxSpend?: number
    categories?: string[]
    performance?: "excellent" | "good" | "average" | "poor"
    riskLevel?: "low" | "medium" | "high"
  }
  vendorCount: number
  totalSpend: number
  createdAt: string
}

export default function VendorSegmentationPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [segments, setSegments] = useState<VendorSegment[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingSegment, setEditingSegment] = useState<VendorSegment | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    minSpend: "",
    maxSpend: "",
    categories: [] as string[],
    performance: "",
    riskLevel: "",
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadSegments()
  }, [router])

  const loadSegments = () => {
    const stored = localStorage.getItem("vendor_segments")
    if (stored) {
      try {
        setSegments(JSON.parse(stored))
      } catch {
        setSegments(getDefaultSegments())
      }
    } else {
      setSegments(getDefaultSegments())
    }
  }

  const getDefaultSegments = (): VendorSegment[] => [
    {
      id: "strategic",
      name: "Strategic Partners",
      description: "High-value, low-risk vendors critical to operations",
      criteria: { minSpend: 100000, performance: "excellent", riskLevel: "low" },
      vendorCount: 12,
      totalSpend: 2500000,
      createdAt: new Date().toISOString(),
    },
    {
      id: "preferred",
      name: "Preferred Vendors",
      description: "Reliable vendors with good performance",
      criteria: { minSpend: 50000, maxSpend: 100000, performance: "good", riskLevel: "low" },
      vendorCount: 28,
      totalSpend: 1800000,
      createdAt: new Date().toISOString(),
    },
    {
      id: "standard",
      name: "Standard Suppliers",
      description: "Regular suppliers with average performance",
      criteria: { minSpend: 10000, maxSpend: 50000, performance: "average", riskLevel: "medium" },
      vendorCount: 45,
      totalSpend: 950000,
      createdAt: new Date().toISOString(),
    },
  ]

  const saveSegments = (newSegments: VendorSegment[]) => {
    localStorage.setItem("vendor_segments", JSON.stringify(newSegments))
    setSegments(newSegments)
  }

  const handleAddSegment = () => {
    setEditingSegment(null)
    setFormData({
      name: "",
      description: "",
      minSpend: "",
      maxSpend: "",
      categories: [],
      performance: "",
      riskLevel: "",
    })
    setModalVisible(true)
  }

  const handleEditSegment = (segment: VendorSegment) => {
    setEditingSegment(segment)
    setFormData({
      name: segment.name,
      description: segment.description,
      minSpend: segment.criteria.minSpend?.toString() || "",
      maxSpend: segment.criteria.maxSpend?.toString() || "",
      categories: segment.criteria.categories || [],
      performance: segment.criteria.performance || "",
      riskLevel: segment.criteria.riskLevel || "",
    })
    setModalVisible(true)
  }

  const handleDeleteSegment = (segmentId: string) => {
    if (!confirm("Are you sure you want to delete this segment?")) return
    const updated = segments.filter((s) => s.id !== segmentId)
    saveSegments(updated)
    showToast("Segment deleted successfully", "success")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const segmentData: VendorSegment = {
      id: editingSegment?.id || `segment_${Date.now()}`,
      name: formData.name,
      description: formData.description,
      criteria: {
        minSpend: formData.minSpend ? Number(formData.minSpend) : undefined,
        maxSpend: formData.maxSpend ? Number(formData.maxSpend) : undefined,
        categories: formData.categories,
        performance: formData.performance as any,
        riskLevel: formData.riskLevel as any,
      },
      vendorCount: editingSegment?.vendorCount || 0,
      totalSpend: editingSegment?.totalSpend || 0,
      createdAt: editingSegment?.createdAt || new Date().toISOString(),
    }

    if (editingSegment) {
      const updated = segments.map((s) => (s.id === editingSegment.id ? segmentData : s))
      saveSegments(updated)
      showToast("Segment updated successfully", "success")
    } else {
      saveSegments([...segments, segmentData])
      showToast("Segment created successfully", "success")
    }

    setModalVisible(false)
  }

  const getSegmentColor = (segment: VendorSegment) => {
    if (segment.criteria.riskLevel === "low") return "border-green-200 bg-green-50"
    if (segment.criteria.riskLevel === "medium") return "border-yellow-200 bg-yellow-50"
    if (segment.criteria.riskLevel === "high") return "border-red-200 bg-red-50"
    return "border-gray-200 bg-gray-50"
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Vendor Segmentation</h1>
          <p className="text-muted-foreground mt-1">Categorize vendors based on performance and spend</p>
        </div>
        <button
          onClick={handleAddSegment}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
        >
          Create Segment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {segments.map((segment) => (
          <div key={segment.id} className={`border rounded-lg p-6 ${getSegmentColor(segment)}`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{segment.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{segment.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEditSegment(segment)}
                  className="p-1 text-muted-foreground hover:text-foreground"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteSegment(segment.id)}
                  className="p-1 text-red-500 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Vendors:</span>
                <span className="text-sm font-medium text-foreground">{segment.vendorCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Spend:</span>
                <span className="text-sm font-medium text-foreground">${segment.totalSpend.toLocaleString()}</span>
              </div>
              {segment.criteria.minSpend && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Min Spend:</span>
                  <span className="text-sm font-medium text-foreground">${segment.criteria.minSpend.toLocaleString()}</span>
                </div>
              )}
              {segment.criteria.performance && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Performance:</span>
                  <span className="text-sm font-medium text-foreground capitalize">{segment.criteria.performance}</span>
                </div>
              )}
              {segment.criteria.riskLevel && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Risk Level:</span>
                  <span className={`text-sm font-medium capitalize ${
                    segment.criteria.riskLevel === "low" ? "text-green-600" :
                    segment.criteria.riskLevel === "medium" ? "text-yellow-600" : "text-red-600"
                  }`}>
                    {segment.criteria.riskLevel}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {editingSegment ? "Edit Segment" : "Create Segment"}
              </h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Segment Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Min Spend ($)</label>
                  <input
                    type="number"
                    value={formData.minSpend}
                    onChange={(e) => setFormData({ ...formData, minSpend: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Max Spend ($)</label>
                  <input
                    type="number"
                    value={formData.maxSpend}
                    onChange={(e) => setFormData({ ...formData, maxSpend: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Performance</label>
                  <select
                    value={formData.performance}
                    onChange={(e) => setFormData({ ...formData, performance: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select Performance</option>
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="average">Average</option>
                    <option value="poor">Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Risk Level</label>
                  <select
                    value={formData.riskLevel}
                    onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="">Select Risk Level</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-border-2 rounded-lg hover:bg-muted text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
                >
                  {editingSegment ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}