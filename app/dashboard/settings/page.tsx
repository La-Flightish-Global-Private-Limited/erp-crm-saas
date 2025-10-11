"use client"

import { useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { showToast } from "@/lib/toast"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"


export default function SettingsPage() {
  const [user] = useState(getCurrentUser())
  const [settings, setSettings] = useState({
    companyName: "Acme Corp",
    logo: "",
    address: "123 Business St",
    city: "New York",
    country: "USA",
    phone: "+1-555-0123",
    website: "https://acme.com",
    taxRate: 10,
    fiscalYear: "January",
    timezone: "UTC-5",
    dateFormat: "MM/DD/YYYY",
    currency: "USD",
    passwordMinLength: 8,
    sessionTimeout: 30,
    backupEnabled: true
  })

  const handleSave = () => {
    localStorage.setItem("company_settings", JSON.stringify(settings))
    showToast("Settings saved successfully", "success")
  }

  const handleBackup = () => {
    const data = {
      settings,
      workflows: localStorage.getItem("erp_workflows"),
      users: localStorage.getItem("erp_users"),
      timestamp: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `backup-${Date.now()}.json`
    a.click()
    showToast("Backup downloaded", "success")
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Company Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <input
            placeholder="Company Name"
            value={settings.companyName}
            onChange={(e) => setSettings({...settings, companyName: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          />
          <input
            placeholder="Phone"
            value={settings.phone}
            onChange={(e) => setSettings({...settings, phone: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          />
          <input
            placeholder="Address"
            value={settings.address}
            onChange={(e) => setSettings({...settings, address: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          />
          <input
            placeholder="Website"
            value={settings.website}
            onChange={(e) => setSettings({...settings, website: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Financial Settings</h2>
        <div className="grid grid-cols-3 gap-4">
          <input
            type="number"
            placeholder="Tax Rate (%)"
            value={settings.taxRate}
            onChange={(e) => setSettings({...settings, taxRate: Number(e.target.value)})}
            className="px-3 py-2 border-2 rounded-lg"
          />
          <select
            value={settings.fiscalYear}
            onChange={(e) => setSettings({...settings, fiscalYear: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          >
            <option value="January">January</option>
            <option value="April">April</option>
            <option value="July">July</option>
          </select>
          <select
            value={settings.currency}
            onChange={(e) => setSettings({...settings, currency: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">System Settings</h2>
        <div className="grid grid-cols-2 gap-4">
          <select
            value={settings.timezone}
            onChange={(e) => setSettings({...settings, timezone: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          >
            <option value="UTC-5">UTC-5 (EST)</option>
            <option value="UTC+0">UTC+0 (GMT)</option>
            <option value="UTC+1">UTC+1 (CET)</option>
          </select>
          <select
            value={settings.dateFormat}
            onChange={(e) => setSettings({...settings, dateFormat: e.target.value})}
            className="px-3 py-2 border-2 rounded-lg"
          >
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Security</h2>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Min Password Length"
            value={settings.passwordMinLength}
            onChange={(e) => setSettings({...settings, passwordMinLength: Number(e.target.value)})}
            className="px-3 py-2 border-2 rounded-lg"
          />
          <input
            type="number"
            placeholder="Session Timeout (min)"
            value={settings.sessionTimeout}
            onChange={(e) => setSettings({...settings, sessionTimeout: Number(e.target.value)})}
            className="px-3 py-2 border-2 rounded-lg"
          />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Backup & Restore</h2>
        <div className="flex gap-4">
          <Button onClick={handleBackup}>Download Backup</Button>
          <input type="file" accept=".json" className="hidden" id="restore" />
          <Button variant="outline" onClick={() => document.getElementById("restore")?.click()}>
            Restore Backup
          </Button>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave}>Save Settings</Button>
      </div>
    </div>
  )
}