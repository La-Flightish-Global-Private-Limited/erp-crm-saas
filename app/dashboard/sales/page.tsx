"use client"

import type React from "react"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant, type User } from "@/lib/auth"
import { userHasPermission, Permission } from "@/lib/rbac"

import {
  saveDeal,
  deleteDeal,
  updateDealStage,
  getDealsByStage,
  pipelineStages,
  type Deal,
  type PipelineStage,
} from "@/lib/sales"
import { getContacts } from "@/lib/crm"
import { PipelineColumn } from "@/components/sales/pipeline-column"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function SalesPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [dealsByStage, setDealsByStage] = useState<Record<PipelineStage, Deal[]>>({
    prospecting: [],
    qualification: [],
    proposal: [],
    negotiation: [],
    closed_won: [],
    closed_lost: [],
  })
  const [modalVisible, setModalVisible] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null)
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null)
  const [contacts, setContacts] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: "",
    contactId: "",
    contactName: "",
    company: "",
    value: "",
    stage: "prospecting" as PipelineStage,
    probability: "",
    expectedCloseDate: "",
    description: "",
    notes: "",
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadDeals(user.tenantId)
    loadContacts(user.tenantId)
  }, [router])

  const loadDeals = (tenantId: string) => {
    const grouped = getDealsByStage(tenantId)
    setDealsByStage(grouped)
  }

  const loadContacts = (tenantId: string) => {
    const contactList = getContacts(tenantId)
    setContacts(contactList)
  }

  const handleAdd = () => {
    setEditingDeal(null)
    setFormData({
      title: "",
      contactId: "",
      contactName: "",
      company: "",
      value: "",
      stage: "prospecting",
      probability: "",
      expectedCloseDate: "",
      description: "",
      notes: "",
    })
    setModalVisible(true)
  }

  const handleDealClick = (deal: Deal) => {
    setSelectedDeal(deal)
    setDetailModalVisible(true)
  }

  const handleEdit = () => {
    if (selectedDeal) {
      setEditingDeal(selectedDeal)
      setFormData({
        title: selectedDeal.title,
        contactId: selectedDeal.contactId || "",
        contactName: selectedDeal.contactName,
        company: selectedDeal.company,
        value: selectedDeal.value.toString(),
        stage: selectedDeal.stage,
        probability: selectedDeal.probability.toString(),
        expectedCloseDate: selectedDeal.expectedCloseDate.split("T")[0],
        description: selectedDeal.description,
        notes: selectedDeal.notes,
      })
      setDetailModalVisible(false)
      setModalVisible(true)
    }
  }

  const handleDelete = () => {
    if (selectedDeal) {
      deleteDeal(selectedDeal.id)
      loadDeals(currentUser!.tenantId)
      setDetailModalVisible(false)
    }
  }

  const handleDrop = (dealId: string, newStage: PipelineStage) => {
    updateDealStage(dealId, newStage)
    loadDeals(currentUser!.tenantId)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const tenant = getCurrentTenant()
    if (!tenant || !currentUser) return

    const selectedContact = contacts.find((c) => c.id === formData.contactId)

    const deal: Deal = editingDeal
      ? {
          ...editingDeal,
          title: formData.title,
          contactId: formData.contactId,
          contactName: selectedContact
            ? `${selectedContact.firstName} ${selectedContact.lastName}`
            : formData.contactName,
          company: formData.company,
          value: Number.parseFloat(formData.value),
          stage: formData.stage,
          probability: Number.parseFloat(formData.probability),
          expectedCloseDate: new Date(formData.expectedCloseDate).toISOString(),
          description: formData.description,
          notes: formData.notes,
          updatedAt: new Date().toISOString(),
        }
      : {
          id: `deal_${Date.now()}`,
          tenantId: tenant.id,
          title: formData.title,
          contactId: formData.contactId,
          contactName: selectedContact
            ? `${selectedContact.firstName} ${selectedContact.lastName}`
            : formData.contactName,
          company: formData.company,
          value: Number.parseFloat(formData.value),
          stage: formData.stage,
          probability: Number.parseFloat(formData.probability),
          expectedCloseDate: new Date(formData.expectedCloseDate).toISOString(),
          description: formData.description,
          notes: formData.notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: currentUser.id,
        }

    saveDeal(deal)
    setModalVisible(false)
    loadDeals(currentUser.tenantId)
  }

  if (!currentUser) return null

  const allDeals = Object.values(dealsByStage).flat()
  const totalValue = allDeals.reduce((sum, deal) => sum + deal.value, 0)
  const wonDeals = dealsByStage.closed_won
  const wonValue = wonDeals.reduce((sum, deal) => sum + deal.value, 0)

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-foreground">Sales Pipeline</h1>
          {userHasPermission(currentUser, Permission.MANAGE_SALES) && (
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Add Deal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Pipeline Value</p>
            <p className="text-3xl font-bold text-foreground">${totalValue.toLocaleString()}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Won Deals</p>
            <p className="text-3xl font-bold text-green-600">${wonValue.toLocaleString()}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Deals</p>
            <p className="text-3xl font-bold text-foreground">{allDeals.length}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {pipelineStages.map((stage) => (
          <PipelineColumn
            key={stage.key}
            stage={stage.key}
            label={stage.label}
            color={stage.color}
            deals={dealsByStage[stage.key]}
            onDealClick={handleDealClick}
            onDrop={handleDrop}
          />
        ))}
      </div>

      {/* Add/Edit Deal Modal */}
      {modalVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">{editingDeal ? "Edit Deal" : "Add Deal"}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Deal Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Contact</label>
                    <select
                      value={formData.contactId}
                      onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    >
                      <option value="">Select contact</option>
                      {contacts.map((contact) => (
                        <option key={contact.id} value={contact.id}>
                          {contact.firstName} {contact.lastName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Contact Name (if not in list)
                    </label>
                    <input
                      type="text"
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Company *</label>
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Deal Value *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Stage *</label>
                    <select
                      required
                      value={formData.stage}
                      onChange={(e) => setFormData({ ...formData, stage: e.target.value as PipelineStage })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    >
                      {pipelineStages.map((stage) => (
                        <option key={stage.key} value={stage.key}>
                          {stage.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Probability (%) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={formData.probability}
                      onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Expected Close Date *</label>
                    <input
                      type="date"
                      required
                      value={formData.expectedCloseDate}
                      onChange={(e) => setFormData({ ...formData, expectedCloseDate: e.target.value })}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Notes</label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-primary focus:border-2-transparent"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalVisible(false)}
                    className="px-4 py-2 border border-border-2 text-foreground rounded-lg hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    {editingDeal ? "Update" : "Add"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Deal Details Modal */}
      {detailModalVisible && selectedDeal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-2 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Deal Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Title</p>
                  <p className="text-foreground">{selectedDeal.title}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Contact</p>
                  <p className="text-foreground">{selectedDeal.contactName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Company</p>
                  <p className="text-foreground">{selectedDeal.company}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Value</p>
                  <p className="text-foreground">${selectedDeal.value.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Probability</p>
                  <p className="text-foreground">{selectedDeal.probability}%</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Expected Close Date</p>
                  <p className="text-foreground">{new Date(selectedDeal.expectedCloseDate).toLocaleDateString()}</p>
                </div>
                {selectedDeal.description && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Description</p>
                    <p className="text-foreground">{selectedDeal.description}</p>
                  </div>
                )}
                {selectedDeal.notes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Notes</p>
                    <p className="text-foreground">{selectedDeal.notes}</p>
                  </div>
                )}
              </div>

              {userHasPermission(currentUser, Permission.MANAGE_SALES) && (
                <div className="flex justify-end gap-3 pt-6 border-2-t mt-6">
                  <button
                    onClick={() => setDetailModalVisible(false)}
                    className="px-4 py-2 border border-border-2 text-foreground rounded-lg hover:bg-card/80 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleEdit}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
      </div>
    )}
  </div>
  )
}
