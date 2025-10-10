export interface FieldConfig {
  name: string
  label: string
  type: "text" | "number" | "email" | "date" | "select" | "textarea" | "checkbox"
  required: boolean
  options?: string[]
  validation?: string
  defaultValue?: any
}

export interface ModuleConfig {
  id: string
  name: string
  label: string
  description: string
  icon: string
  fields: FieldConfig[]
  permissions: string[]
  createdAt: string
  updatedAt: string
}

export function parseCSVToModuleConfig(csvContent: string): ModuleConfig | null {
  try {
    const lines = csvContent.trim().split("\n")
    if (lines.length < 2) return null

    const headers = lines[0].split(",").map((h) => h.trim())
    const fields: FieldConfig[] = []

    // Parse field definitions (skip header row)
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim())
      if (values.length < headers.length) continue

      const field: FieldConfig = {
        name: values[0] || "",
        label: values[1] || "",
        type: (values[2] || "text") as any,
        required: values[3]?.toLowerCase() === "true",
        options: values[4] ? values[4].split("|") : undefined,
        validation: values[5] || undefined,
        defaultValue: values[6] || undefined,
      }

      if (field.name) {
        fields.push(field)
      }
    }

    return {
      id: `module_${Date.now()}`,
      name: "custom_module",
      label: "Custom Module",
      description: "Module created from CSV",
      icon: "file",
      fields,
      permissions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  } catch (error) {
    console.error("[v0] CSV parsing error:", error)
    return null
  }
}

export function generateCSVTemplate(): string {
  return `name,label,type,required,options,validation,defaultValue
first_name,First Name,text,true,,,,
last_name,Last Name,text,true,,,,
email,Email Address,email,true,,email,,
phone,Phone Number,text,false,,phone,,
status,Status,select,true,active|inactive|pending,,,
notes,Notes,textarea,false,,,,
created_date,Created Date,date,true,,,,`
}

export function getModuleConfigs(): ModuleConfig[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem("moduleConfigs") || "[]")
}

export function saveModuleConfig(config: ModuleConfig): void {
  if (typeof window === "undefined") return
  const configs = getModuleConfigs()
  const existingIndex = configs.findIndex((c) => c.id === config.id)

  if (existingIndex >= 0) {
    configs[existingIndex] = { ...config, updatedAt: new Date().toISOString() }
  } else {
    configs.push(config)
  }

  localStorage.setItem("moduleConfigs", JSON.stringify(configs))
}

export function deleteModuleConfig(configId: string): void {
  if (typeof window === "undefined") return
  const configs = getModuleConfigs()
  const filtered = configs.filter((c) => c.id !== configId)
  localStorage.setItem("moduleConfigs", JSON.stringify(filtered))
}

export function getModuleData(moduleId: string): any[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem(`moduleData_${moduleId}`) || "[]")
}

export function saveModuleData(moduleId: string, data: any[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(`moduleData_${moduleId}`, JSON.stringify(data))
}
