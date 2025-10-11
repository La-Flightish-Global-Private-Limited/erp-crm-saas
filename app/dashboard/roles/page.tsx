"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { Role, Permission, getRoleDisplayName, getRolePermissions, userHasPermission } from "@/lib/rbac"
import { showToast } from "@/lib/toast"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


interface CustomRole {
  id: string
  name: string
  displayName: string
  permissions: Permission[]
  isSystem: boolean
  createdAt: string
}

export default function RolesPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [customRoles, setCustomRoles] = useState<CustomRole[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState<CustomRole | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    permissions: [] as Permission[],
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadCustomRoles()
  }, [router])

  const loadCustomRoles = () => {
    const stored = localStorage.getItem("custom_roles")
    if (stored) {
      try {
        setCustomRoles(JSON.parse(stored))
      } catch {
        setCustomRoles([])
      }
    }
  }

  const saveCustomRoles = (roles: CustomRole[]) => {
    localStorage.setItem("custom_roles", JSON.stringify(roles))
    setCustomRoles(roles)
  }

  const handleAddRole = () => {
    setEditingRole(null)
    setFormData({ name: "", displayName: "", permissions: [] })
    setModalVisible(true)
  }

  const handleEditRole = (role: CustomRole) => {
    setEditingRole(role)
    setFormData({
      name: role.name,
      displayName: role.displayName,
      permissions: role.permissions,
    })
    setModalVisible(true)
  }

  const handleDeleteRole = (roleId: string) => {
    if (!confirm("Are you sure you want to delete this role?")) return
    const updated = customRoles.filter((r) => r.id !== roleId)
    saveCustomRoles(updated)
    showToast("Role deleted successfully", "success")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingRole) {
      const updated = customRoles.map((r) =>
        r.id === editingRole.id
          ? { ...r, name: formData.name, displayName: formData.displayName, permissions: formData.permissions }
          : r,
      )
      saveCustomRoles(updated)
      showToast("Role updated successfully", "success")
    } else {
      const newRole: CustomRole = {
        id: `role_${Date.now()}`,
        name: formData.name,
        displayName: formData.displayName,
        permissions: formData.permissions,
        isSystem: false,
        createdAt: new Date().toISOString(),
      }
      saveCustomRoles([...customRoles, newRole])
      showToast("Role created successfully", "success")
    }

    setModalVisible(false)
  }

  const togglePermission = (permission: Permission) => {
    if (formData.permissions.includes(permission)) {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter((p) => p !== permission),
      })
    } else {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, permission],
      })
    }
  }

  if (!currentUser) return null

  const canManageRoles = userHasPermission(currentUser, Permission.MANAGE_ROLES)

  const systemRoles = Object.values(Role).map((role) => ({
    id: role,
    name: role,
    displayName: getRoleDisplayName(role),
    permissions: getRolePermissions(role),
    isSystem: true,
    createdAt: "",
  }))

  const allRoles = [...systemRoles, ...customRoles]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Role Management</h1>
          <p className="text-muted-foreground mt-1">Manage roles and permissions</p>
        </div>
        {canManageRoles && (
          <button
            onClick={handleAddRole}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200"
          >
            Create Role
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {allRoles.map((role) => (
          <div key={role.id} className="border border-border-2 rounded-lg p-6 bg-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{role.displayName}</h3>
                <p className="text-sm text-muted-foreground">
                  {role.isSystem ? "System Role" : "Custom Role"} • {role.permissions.length} permissions
                </p>
              </div>
              {!role.isSystem && canManageRoles && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditRole(role)}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteRole(role.id)}
                    className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Permissions:</h4>
              <div className="flex flex-wrap gap-1">
                {role.permissions.slice(0, 5).map((permission) => (
                  <span key={permission} className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                    {permission.replace(/_/g, " ")}
                  </span>
                ))}
                {role.permissions.length > 5 && (
                  <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                    +{role.permissions.length - 5} more
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {editingRole ? "Edit Role" : "Create Role"}
              </h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Role Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">Display Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    className="w-full px-3 py-2 border border-2-input rounded-lg bg-background text-foreground"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Permissions</label>
                <div className="space-y-2 border border-border-2 rounded-lg p-4 max-h-64 overflow-y-auto">
                  {Object.values(Permission).map((permission) => (
                    <label key={permission} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(permission)}
                        onChange={() => togglePermission(permission)}
                        className="rounded"
                      />
                      <span className="text-sm text-foreground">
                        {permission.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                    </label>
                  ))}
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
                  {editingRole ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}