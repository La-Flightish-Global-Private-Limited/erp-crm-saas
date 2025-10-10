"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getTenantUsers, type User } from "@/lib/auth"
import { Role, getRoleDisplayName, userHasPermission, Permission } from "@/lib/rbac"

import { DataTable, type Column } from "@/components/ui/data-table"
import type { Filter } from "@/components/ui/filter-panel"
import { BulkActions } from "@/components/ui/bulk-actions"

export default function UsersPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: Role.USER,
  })
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadUsers(user.tenantId)
  }, [router])

  const loadUsers = (tenantId: string) => {
    const tenantUsers = getTenantUsers(tenantId)
    setUsers(tenantUsers)
  }

  const handleAddUser = () => {
    setEditingUser(null)
    setFormData({ name: "", email: "", password: "", role: Role.USER })
    setModalVisible(true)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    })
    setModalVisible(true)
  }

  const handleDeleteUser = (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
    const updatedUsers = allUsers.filter((u: User) => u.id !== userId)
    localStorage.setItem("users", JSON.stringify(updatedUsers))
    loadUsers(currentUser!.tenantId)
  }

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedItems.length} user(s)?`)) {
      const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const updatedUsers = allUsers.filter((u: User) => !selectedItems.includes(u.id))
      localStorage.setItem("users", JSON.stringify(updatedUsers))
      setSelectedItems([])
      loadUsers(currentUser!.tenantId)
    }
  }

  const handleExport = () => {
    const dataToExport = selectedItems.length > 0 ? users.filter((user) => selectedItems.includes(user.id)) : users

    const csv = [
      ["Name", "Email", "Role", "Created"],
      ...dataToExport.map((user) => [
        user.name,
        user.email,
        getRoleDisplayName(user.role),
        new Date(user.createdAt).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `users-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingUser) {
      // Update existing user
      const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const userIndex = allUsers.findIndex((u: User) => u.id === editingUser.id)

      if (userIndex !== -1) {
        allUsers[userIndex] = {
          ...allUsers[userIndex],
          name: formData.name,
          email: formData.email,
          role: formData.role,
        }
        localStorage.setItem("users", JSON.stringify(allUsers))
      }
    } else {
      // Add new user
      const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const newUser: User = {
        id: `user_${Date.now()}`,
        name: formData.name,
        email: formData.email,
        password: formData.password,
        tenantId: currentUser!.tenantId,
        role: formData.role,
        createdAt: new Date().toISOString(),
      }
      allUsers.push(newUser)
      localStorage.setItem("users", JSON.stringify(allUsers))
    }

    setModalVisible(false)
    loadUsers(currentUser!.tenantId)
  }

  if (!currentUser) return null

  const canManageUsers = userHasPermission(currentUser, Permission.MANAGE_USERS)

  const columns: Column<User>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "role",
      label: "Role",
      sortable: true,
      render: (user) => (
        <span className="px-2 py-1 text-xs rounded bg-muted text-foreground">{getRoleDisplayName(user.role)}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      render: (user) => new Date(user.createdAt).toLocaleDateString(),
    },
  ]

  const filters: Filter[] = [
    {
      key: "role",
      label: "Role",
      type: "select",
      options: Object.values(Role).map((role) => ({
        label: getRoleDisplayName(role),
        value: role,
      })),
    },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">User Management</h2>
        {canManageUsers && (
          <button
            onClick={handleAddUser}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
              />
            </svg>
            Add User
          </button>
        )}
      </div>

      <DataTable
        data={users}
        columns={columns}
        searchKeys={["name", "email"]}
        filters={filters}
        onEdit={canManageUsers ? handleEditUser : undefined}
        onDelete={canManageUsers ? handleDeleteUser : undefined}
        selectable={canManageUsers}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
      />

      {canManageUsers && selectedItems.length > 0 && (
        <BulkActions
          selectedCount={selectedItems.length}
          onDelete={handleBulkDelete}
          onExport={handleExport}
          onClearSelection={() => setSelectedItems([])}
        />
      )}

      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{editingUser ? "Edit User" : "Add User"}</h3>
              <button onClick={() => setModalVisible(false)} className="text-muted-foreground hover:text-foreground">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
                  required
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
                    required
                    minLength={8}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                  className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
                  required
                >
                  {Object.values(Role).map((role) => (
                    <option key={role} value={role}>
                      {getRoleDisplayName(role)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 border border-border rounded hover:bg-muted text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
                >
                  {editingUser ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
      </div>
    )}
  </div>
  )
}
