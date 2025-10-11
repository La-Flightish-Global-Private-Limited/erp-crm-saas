"use client"

import type React from "react"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"
import { Permission, userHasPermission } from "@/lib/rbac"

import { getScoringRules, saveScoringRule, initializeDefaultScoringRules, type LeadScoringRule } from "@/lib/crm"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function LeadScoringPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [rules, setRules] = useState<LeadScoringRule[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRule, setEditingRule] = useState<LeadScoringRule | null>(null)
  const [formData, setFormData] = useState<Partial<LeadScoringRule>>({})

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    if (!userHasPermission(user, Permission.MANAGE_LEADS)) {
      router.push("/dashboard")
      return
    }

    setCurrentUser(user)
    loadRules(user.tenantId)
  }, [router])

  const loadRules = (tenantId: string) => {
    let data = getScoringRules(tenantId)

    // Initialize default rules if empty
    if (data.length === 0) {
      initializeDefaultScoringRules(tenantId)
      data = getScoringRules(tenantId)
    }

    setRules(data)
  }

  const handleAdd = () => {
    setEditingRule(null)
    setFormData({ category: "demographic", operator: "equals", points: 10, active: true })
    setModalVisible(true)
  }

  const handleEdit = (rule: LeadScoringRule) => {
    setEditingRule(rule)
    setFormData(rule)
    setModalVisible(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return

    const rule: LeadScoringRule = editingRule
      ? { ...editingRule, ...formData }
      : {
          id: `rule_${Date.now()}`,
          tenantId: currentUser.tenantId,
          name: formData.name || "",
          category: (formData.category as LeadScoringRule["category"]) || "demographic",
          field: formData.field || "",
          operator: (formData.operator as LeadScoringRule["operator"]) || "equals",
          value: formData.value || "",
          points: formData.points || 0,
          active: formData.active !== false,
        }

    saveScoringRule(rule)
    setModalVisible(false)
    loadRules(currentUser.tenantId)
  }

  const toggleActive = (rule: LeadScoringRule) => {
    saveScoringRule({ ...rule, active: !rule.active })
    loadRules(currentUser!.tenantId)
  }

  if (!currentUser) return null

  const categoryColors = {
    demographic: "bg-blue-100 text-blue-800",
    firmographic: "bg-purple-100 text-purple-800",
    behavioral: "bg-green-100 text-green-800",
  }

  return (
    <div><div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Lead Scoring Rules</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure rules to automatically score leads</p>
        </div>
        <button
          onClick={handleAdd}
          className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 font-medium transition-all duration-200"
        >
          + Add Rule
        </button>
      </div>

      <div className="rounded-lg border border-border-2 bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border-2 bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Rule Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Condition
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Points
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-2">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{rule.name}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${categoryColors[rule.category]}`}>
                      {rule.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {rule.field} {rule.operator} "{rule.value}"
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">+{rule.points}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleActive(rule)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        rule.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {rule.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleEdit(rule)} className="text-sm text-primary hover:underline">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-card border border-border-2 p-6">
            <h3 className="mb-4 text-xl font-bold text-foreground">
              {editingRule ? "Edit Scoring Rule" : "Add Scoring Rule"}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Rule Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Category *</label>
                    <select
                      required
                      value={formData.category || "demographic"}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value as LeadScoringRule["category"] })
                      }
                      className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                    >
                      <option value="demographic">Demographic</option>
                      <option value="firmographic">Firmographic</option>
                      <option value="behavioral">Behavioral</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Field *</label>
                    <input
                      type="text"
                      required
                      value={formData.field || ""}
                      onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                      className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                      placeholder="e.g., jobTitle, companySize"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Operator *</label>
                    <select
                      required
                      value={formData.operator || "equals"}
                      onChange={(e) =>
                        setFormData({ ...formData, operator: e.target.value as LeadScoringRule["operator"] })
                      }
                      className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                    >
                      <option value="equals">Equals</option>
                      <option value="contains">Contains</option>
                      <option value="greater_than">Greater Than</option>
                      <option value="less_than">Less Than</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Value *</label>
                    <input
                      type="text"
                      required
                      value={formData.value || ""}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Points *</label>
                  <input
                    type="number"
                    required
                    min="-100"
                    max="100"
                    value={formData.points || 0}
                    onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                    className="w-full rounded border border-border bg-background text-foreground px-3 py-2 focus:border-2-primary focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="active"
                    checked={formData.active !== false}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="rounded border-border-2"
                  />
                  <label htmlFor="active" className="text-sm text-foreground">
                    Active
                  </label>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="rounded border border-border-2 px-4 py-2 hover:bg-accent text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-all duration-200"
                >
                  {editingRule ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>)
}
