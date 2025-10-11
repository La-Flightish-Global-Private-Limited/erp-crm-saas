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


interface Location {
  id: string
  name: string
  code: string
  type: "warehouse" | "store" | "office" | "distribution_center"
  address: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }
  capacity: number
  currentUtilization: number
  manager: string
  phone: string
  email: string
  status: "active" | "inactive" | "maintenance"
  createdAt: string
}

export default function InventoryLocationsPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "warehouse" as Location["type"],
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "",
    capacity: 0,
    manager: "",
    phone: "",
    email: "",
    status: "active" as Location["status"],
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadLocations()
  }, [router])

  const loadLocations = () => {
    const stored = localStorage.getItem("inventory_locations")
    if (stored) {
      try {
        setLocations(JSON.parse(stored))
      } catch {
        setLocations(getDefaultLocations())
      }
    } else {
      setLocations(getDefaultLocations())
    }
  }

  const getDefaultLocations = (): Location[] => [
    {
      id: "loc1",
      name: "Main Warehouse",
      code: "WH001",
      type: "warehouse",
      address: {
        street: "123 Industrial Blvd",
        city: "New York",
        state: "NY",
        zip: "10001",
        country: "USA",
      },
      capacity: 10000,
      currentUtilization: 7500,
      manager: "John Smith",
      phone: "+1-555-0123",
      email: "warehouse@company.com",
      status: "active",
      createdAt: new Date().toISOString(),
    },
    {
      id: "loc2",
      name: "West Coast Distribution",
      code: "DC001",
      type: "distribution_center",
      address: {
        street: "456 Commerce Ave",
        city: "Los Angeles",
        state: "CA",
        zip: "90001",
        country: "USA",
      },
      capacity: 15000,
      currentUtilization: 12000,
      manager: "Sarah Johnson",
      phone: "+1-555-0124",
      email: "westcoast@company.com",
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ]

  const saveLocations = (newLocations: Location[]) => {
    localStorage.setItem("inventory_locations", JSON.stringify(newLocations))
    setLocations(newLocations)
  }

  const handleAdd = () => {
    setEditingLocation(null)
    setFormData({
      name: "",
      code: "",
      type: "warehouse",
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "",
      capacity: 0,
      manager: "",
      phone: "",
      email: "",
      status: "active",
    })
    setModalVisible(true)
  }

  const handleEdit = (location: Location) => {
    setEditingLocation(location)
    setFormData({
      name: location.name,
      code: location.code,
      type: location.type,
      street: location.address.street,
      city: location.address.city,
      state: location.address.state,
      zip: location.address.zip,
      country: location.address.country,
      capacity: location.capacity,
      manager: location.manager,
      phone: location.phone,
      email: location.email,
      status: location.status,
    })
    setModalVisible(true)
  }

  const handleDelete = (locationId: string) => {
    if (!confirm("Are you sure you want to delete this location?")) return
    const updated = locations.filter(l => l.id !== locationId)
    saveLocations(updated)
    showToast("Location deleted successfully", "success")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const locationData: Location = {
      id: editingLocation?.id || `loc_${Date.now()}`,
      name: formData.name,
      code: formData.code,
      type: formData.type,
      address: {
        street: formData.street,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        country: formData.country,
      },
      capacity: formData.capacity,
      currentUtilization: editingLocation?.currentUtilization || 0,
      manager: formData.manager,
      phone: formData.phone,
      email: formData.email,
      status: formData.status,
      createdAt: editingLocation?.createdAt || new Date().toISOString(),
    }

    if (editingLocation) {
      const updated = locations.map(l => l.id === editingLocation.id ? locationData : l)
      saveLocations(updated)
      showToast("Location updated successfully", "success")
    } else {
      saveLocations([...locations, locationData])
      showToast("Location created successfully", "success")
    }

    setModalVisible(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800"
      case "inactive": return "bg-gray-100 text-gray-800"
      case "maintenance": return "bg-yellow-100 text-yellow-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return "text-red-600"
    if (utilization >= 75) return "text-yellow-600"
    return "text-green-600"
  }

  if (!currentUser) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory Locations</h1>
          <p className="text-muted-foreground mt-1">Manage warehouses, stores, and distribution centers</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
        >
          Add Location
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations.map(location => {
          const utilizationPercent = (location.currentUtilization / location.capacity) * 100
          
          return (
            <div key={location.id} className="bg-card border border-border-2 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{location.name}</h3>
                  <p className="text-sm text-muted-foreground">{location.code}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(location.status)}`}>
                  {location.status.toUpperCase()}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="text-sm font-medium text-foreground capitalize">{location.type.replace("_", " ")}</p>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="text-sm text-foreground">
                    {location.address.street}<br/>
                    {location.address.city}, {location.address.state} {location.address.zip}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Capacity Utilization</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          utilizationPercent >= 90 ? "bg-red-500" :
                          utilizationPercent >= 75 ? "bg-yellow-500" : "bg-green-500"
                        }`}
                        style={{ width: `${Math.min(utilizationPercent, 100)}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${getUtilizationColor(utilizationPercent)}`}>
                      {utilizationPercent.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {location.currentUtilization.toLocaleString()} / {location.capacity.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Manager</p>
                  <p className="text-sm text-foreground">{location.manager}</p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleEdit(location)}
                    className="flex-1 px-3 py-2 text-sm border border-border-2 rounded hover:bg-muted text-foreground"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(location.id)}
                    className="flex-1 px-3 py-2 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {editingLocation ? "Edit Location" : "Add Location"}
              </h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Location Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Location Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as Location["type"] })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="warehouse">Warehouse</option>
                    <option value="store">Store</option>
                    <option value="office">Office</option>
                    <option value="distribution_center">Distribution Center</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Location["status"] })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Street Address</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">ZIP Code</label>
                  <input
                    type="text"
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Capacity (sq ft)</label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Manager</label>
                  <input
                    type="text"
                    value={formData.manager}
                    onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                />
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
                  {editingLocation ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}