"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { getCurrentUser, type User } from "@/lib/auth"

import { getModuleConfigs, getModuleData, saveModuleData, type ModuleConfig } from "@/lib/csv-config"
import { DynamicTable } from "@/components/csv-config/dynamic-table"

import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

export default function ModuleDetailPage() {
  const router = useRouter()
  const params = useParams()
  const moduleId = params.id as string

  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [module, setModule] = useState<ModuleConfig | null>(null)
  const [data, setData] = useState<any[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<any>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)

    // Load module config
    const configs = getModuleConfigs()
    const foundModule = configs.find((c) => c.id === moduleId)
    if (!foundModule) {
      alert("Module not found")
      router.push("/dashboard/modules")
      return
    }
    setModule(foundModule)

    // Load module data
    const moduleData = getModuleData(moduleId)
    setData(moduleData)
  }, [router, moduleId])

  const handleAdd = () => {
    setEditingRecord(null)
    setModalVisible(true)
  }

  const handleEdit = (record: any) => {
    setEditingRecord(record)
    setModalVisible(true)
  }

  const handleDelete = (record: any) => {
    const updatedData = data.filter((d) => d.id !== record.id)
    setData(updatedData)
    saveModuleData(moduleId, updatedData)
    alert("Record deleted successfully")
  }

  const handleSubmit = (values: any) => {
    let updatedData: any[]

    if (editingRecord) {
      // Update existing record
      updatedData = data.map((d) => (d.id === editingRecord.id ? { ...d, ...values } : d))
      alert("Record updated successfully")
    } else {
      // Add new record
      const newRecord = {
        id: `record_${Date.now()}`,
        ...values,
        createdAt: new Date().toISOString(),
      }
      updatedData = [...data, newRecord]
      alert("Record added successfully")
    }

    setData(updatedData)
    saveModuleData(moduleId, updatedData)
    setModalVisible(false)
  }

  if (!currentUser || !module) return null

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{module.label}</h2>
          <p className="text-muted-foreground">{module.description}</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-all duration-200"
        >
          + Add Record
        </button>
      </div>

      <div className="bg-card rounded-lg border-2 border-2-border-2 p-6">
        <DynamicTable config={module} data={data} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-2-border-2">
            <h2 className="text-xl font-bold text-foreground mb-4">{editingRecord ? "Edit Record" : "Add Record"}</h2>
            <DynamicForm
              config={module}
              initialValues={editingRecord}
              onSubmit={handleSubmit}
              onCancel={() => setModalVisible(false)}
            />
          </div>
      </div>
    )}
  </div>
  )
}
