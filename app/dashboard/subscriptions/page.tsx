"use client"

import type React from "react"


import { useState, useEffect } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { subscriptionsApi } from "@/lib/api"
import type { SubscriptionPlan, Subscription } from "@/lib/subscriptions"
import { showToast } from "@/lib/toast"
import { DataTable } from "@/components/ui/data-table"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function SubscriptionsPage() {
  const [activeTab, setActiveTab] = useState<"subscriptions" | "plans">("subscriptions")
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [showPlanModal, setShowPlanModal] = useState(false)
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null)
  const [metrics, setMetrics] = useState({ total: 0, active: 0, trialing: 0, pastDue: 0, mrr: 0 })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [plansData, subsData] = await Promise.all([
        subscriptionsApi.getPlans(),
        subscriptionsApi.getAll()
      ])
      setPlans(plansData)
      setSubscriptions(subsData)
      const metricsData = {
        total: subsData.length,
        active: subsData.filter(s => s.status === 'active').length,
        trialing: subsData.filter(s => s.status === 'trialing').length,
        pastDue: subsData.filter(s => s.status === 'past_due').length,
        mrr: subsData.filter(s => s.status === 'active').reduce((sum, s) => sum + s.amount, 0)
      }
      setMetrics(metricsData)
    } catch (error) {
      showToast("Failed to load subscriptions", "error")
    }
  }

  const handleCreatePlan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const planData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Number(formData.get("price")),
      currency: formData.get("currency") as string,
      billingInterval: formData.get("billingInterval") as "monthly" | "quarterly" | "yearly",
      features: (formData.get("features") as string).split("\n").filter(Boolean),
      isActive: formData.get("isActive") === "on",
      trialDays: Number(formData.get("trialDays")),
      setupFee: Number(formData.get("setupFee")),
    }

    try {
      if (editingPlan) {
        await subscriptionsApi.updatePlan(editingPlan.id, planData)
        showToast("Plan updated successfully", "success")
      } else {
        await subscriptionsApi.createPlan(planData)
        showToast("Plan created successfully", "success")
      }
      await loadData()
      setShowPlanModal(false)
      setEditingPlan(null)
    } catch (error) {
      showToast("Failed to save plan", "error")
    }
  }

  const handleCancelSubscription = async (id: string, immediate: boolean) => {
    try {
      await subscriptionsApi.cancel(id, immediate)
      await loadData()
      showToast(immediate ? "Subscription canceled immediately" : "Subscription will cancel at period end", "success")
    } catch (error) {
      showToast("Failed to cancel subscription", "error")
    }
  }

  const subscriptionColumns = [
    { key: "customerName", label: "Customer", sortable: true },
    { key: "planName", label: "Plan", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "amount", label: "Amount", sortable: true },
    { key: "billingInterval", label: "Interval", sortable: true },
    { key: "nextBillingDate", label: "Next Billing", sortable: true },
  ]

  const planColumns = [
    { key: "name", label: "Plan Name", sortable: true },
    { key: "price", label: "Price", sortable: true },
    { key: "billingInterval", label: "Interval", sortable: true },
    { key: "trialDays", label: "Trial Days", sortable: true },
    { key: "isActive", label: "Status", sortable: true },
  ]

  return (
    <div><div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Subscription Management</h1>
            <p className="text-muted-foreground mt-1">Manage subscription plans and customer subscriptions</p>
          </div>
          <Button onClick={() => (activeTab === "plans" ? setShowPlanModal(true) : setShowSubscriptionModal(true))}>
            {activeTab === "plans" ? "Create Plan" : "New Subscription"}
          </Button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <p className="text-sm text-foreground/70">Total Subscriptions</p>
            <p className="text-2xl font-bold text-foreground mt-1">{metrics.total}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <p className="text-sm text-foreground/70">Active</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{metrics.active}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <p className="text-sm text-foreground/70">Trialing</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{metrics.trialing}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <p className="text-sm text-foreground/70">Past Due</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{metrics.pastDue}</p>
          </div>
          <div className="bg-card border border-border-2 rounded-lg p-4">
            <p className="text-sm text-foreground/70">MRR</p>
            <p className="text-2xl font-bold text-foreground mt-1">${metrics.mrr.toFixed(2)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border-2">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("subscriptions")}
              className={`pb-3 px-1 border-b-2 transition-colors ${
                activeTab === "subscriptions"
                  ? "border-primary text-foreground font-medium"
                  : "border-transparent text-foreground/70 hover:text-foreground"
              }`}
            >
              Subscriptions
            </button>
            <button
              onClick={() => setActiveTab("plans")}
              className={`pb-3 px-1 border-b-2 transition-colors ${
                activeTab === "plans"
                  ? "border-primary text-foreground font-medium"
                  : "border-transparent text-foreground/70 hover:text-foreground"
              }`}
            >
              Plans
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === "subscriptions" ? (
          <DataTable
            data={subscriptions.map((sub) => ({
              ...sub,
              nextBillingDate: sub.nextBillingDate.toLocaleDateString(),
              amount: `$${sub.amount} ${sub.currency}`,
            }))}
            columns={subscriptionColumns}
            onRowClick={(sub) => setEditingSubscription(sub as any)}
            actions={(sub) => (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCancelSubscription(sub.id, false)
                  }}
                >
                  Cancel at Period End
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCancelSubscription(sub.id, true)
                  }}
                >
                  Cancel Now
                </Button>
              </div>
            )}
          />
        ) : (
          <DataTable
            data={plans.map((plan) => ({
              ...plan,
              price: `$${plan.price} ${plan.currency}`,
              isActive: plan.isActive ? "Active" : "Inactive",
            }))}
            columns={planColumns}
            onRowClick={(plan) => {
              setEditingPlan(plan as any)
              setShowPlanModal(true)
            }}
          />
        )}

        {/* Plan Modal */}
        {showPlanModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card border border-border-2 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold text-foreground mb-4">{editingPlan ? "Edit Plan" : "Create Plan"}</h2>
              <form onSubmit={handleCreatePlan} className="space-y-4">
                <div>
                  <Label htmlFor="name">Plan Name</Label>
                  <Input id="name" name="name" defaultValue={editingPlan?.name} required />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingPlan?.description} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      defaultValue={editingPlan?.price}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <select
                      id="currency"
                      name="currency"
                      defaultValue={editingPlan?.currency || "USD"}
                      className="w-full px-3 py-2 bg-background border border-2-input rounded-md text-foreground"
                      required
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billingInterval">Billing Interval</Label>
                    <select
                      id="billingInterval"
                      name="billingInterval"
                      defaultValue={editingPlan?.billingInterval || "monthly"}
                      className="w-full px-3 py-2 bg-background border border-2-input rounded-md text-foreground"
                      required
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="trialDays">Trial Days</Label>
                    <Input
                      id="trialDays"
                      name="trialDays"
                      type="number"
                      defaultValue={editingPlan?.trialDays || 0}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="setupFee">Setup Fee</Label>
                  <Input
                    id="setupFee"
                    name="setupFee"
                    type="number"
                    step="0.01"
                    defaultValue={editingPlan?.setupFee || 0}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="features">Features (one per line)</Label>
                  <Textarea
                    id="features"
                    name="features"
                    defaultValue={editingPlan?.features.join("\n")}
                    rows={5}
                    required
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    defaultChecked={editingPlan?.isActive ?? true}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowPlanModal(false)
                      setEditingPlan(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">{editingPlan ? "Update Plan" : "Create Plan"}</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>)
}
