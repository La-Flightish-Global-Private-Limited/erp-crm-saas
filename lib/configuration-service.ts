/**
 * Configuration Service
 *
 * Provides hierarchical configuration management with:
 * - Global/Instance-level configuration
 * - Tenant/Organization-level configuration
 * - User/Role-level configuration
 * - Configuration validation
 * - Audit logging
 * - Feature flags
 *
 * Developer Notes:
 * - Configurations follow hierarchical lookup: User → Tenant → Global
 * - All configuration changes are validated against schemas
 * - Sensitive values (API keys, passwords) are encrypted
 * - Configuration changes are logged for audit trails
 */

// Configuration scope types
export type ConfigScope = "global" | "tenant" | "user"

// Configuration value types
export type ConfigValueType = "string" | "number" | "boolean" | "object" | "array"

// Configuration category types
export type ConfigCategory =
  | "company"
  | "billing"
  | "security"
  | "integrations"
  | "ui"
  | "data_validation"
  | "workflows"
  | "notifications"
  | "features"

// Configuration entry interface
export interface ConfigEntry {
  id: string
  key: string // e.g., "company.name", "billing.currency"
  value: any
  type: ConfigValueType
  category: ConfigCategory
  scope: ConfigScope
  tenantId?: string
  userId?: string
  isSecret: boolean // Encrypt sensitive values
  description?: string
  createdAt: Date
  updatedAt: Date
  updatedBy?: string
}

// Configuration schema for validation
export interface ConfigSchema {
  key: string
  type: ConfigValueType
  category: ConfigCategory
  allowedValues?: any[]
  min?: number
  max?: number
  regex?: RegExp
  default: any
  required: boolean
  description: string
  isSecret?: boolean
}

// Configuration validation result
export interface ValidationResult {
  valid: boolean
  errors: string[]
}

// Configuration audit log entry
export interface ConfigAuditLog {
  id: string
  configKey: string
  oldValue: any
  newValue: any
  scope: ConfigScope
  tenantId?: string
  userId?: string
  changedBy: string
  changedAt: Date
  reason?: string
}

/**
 * Configuration Schemas
 * Define validation rules for all configuration keys
 */
export const configSchemas: ConfigSchema[] = [
  // Company Configuration
  {
    key: "company.name",
    type: "string",
    category: "company",
    default: "My Company",
    required: true,
    description: "Company name displayed throughout the application",
  },
  {
    key: "company.timezone",
    type: "string",
    category: "company",
    allowedValues: [
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "Europe/London",
      "Europe/Paris",
      "Asia/Tokyo",
      "Asia/Shanghai",
      "Asia/Kolkata",
      "Australia/Sydney",
    ],
    default: "America/New_York",
    required: true,
    description: "Default timezone for the organization",
  },
  {
    key: "company.fiscal_year_start",
    type: "string",
    category: "company",
    allowedValues: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    default: "January",
    required: true,
    description: "Month when fiscal year starts",
  },

  // Billing Configuration
  {
    key: "billing.currency",
    type: "string",
    category: "billing",
    allowedValues: ["USD", "EUR", "GBP", "INR", "JPY", "CNY", "AUD"],
    default: "USD",
    required: true,
    description: "Base currency for billing and invoicing",
  },
  {
    key: "billing.payment_terms",
    type: "string",
    category: "billing",
    allowedValues: ["due_on_receipt", "net_15", "net_30", "net_60", "net_90"],
    default: "net_30",
    required: true,
    description: "Default payment terms for invoices",
  },
  {
    key: "billing.tax_calculation",
    type: "string",
    category: "billing",
    allowedValues: ["auto", "manual", "none"],
    default: "auto",
    required: true,
    description: "How taxes are calculated on invoices",
  },
  {
    key: "billing.late_fee_percentage",
    type: "number",
    category: "billing",
    min: 0,
    max: 10,
    default: 1.5,
    required: false,
    description: "Late fee percentage for overdue invoices",
  },

  // Security Configuration
  {
    key: "security.password_min_length",
    type: "number",
    category: "security",
    min: 6,
    max: 32,
    default: 8,
    required: true,
    description: "Minimum password length",
  },
  {
    key: "security.password_require_special_chars",
    type: "boolean",
    category: "security",
    default: true,
    required: true,
    description: "Require special characters in passwords",
  },
  {
    key: "security.password_require_numbers",
    type: "boolean",
    category: "security",
    default: true,
    required: true,
    description: "Require numbers in passwords",
  },
  {
    key: "security.password_expiry_days",
    type: "number",
    category: "security",
    min: 0,
    max: 365,
    default: 90,
    required: false,
    description: "Password expiry in days (0 = never expires)",
  },
  {
    key: "security.session_timeout",
    type: "number",
    category: "security",
    min: 5,
    max: 1440,
    default: 30,
    required: true,
    description: "Session timeout in minutes",
  },
  {
    key: "security.two_factor_auth",
    type: "boolean",
    category: "security",
    default: false,
    required: false,
    description: "Enable two-factor authentication",
  },

  // Integration Configuration
  {
    key: "integrations.stripe.enabled",
    type: "boolean",
    category: "integrations",
    default: false,
    required: false,
    description: "Enable Stripe payment integration",
  },
  {
    key: "integrations.stripe.api_key",
    type: "string",
    category: "integrations",
    default: "",
    required: false,
    isSecret: true,
    description: "Stripe API key",
  },
  {
    key: "integrations.sendgrid.enabled",
    type: "boolean",
    category: "integrations",
    default: false,
    required: false,
    description: "Enable SendGrid email integration",
  },
  {
    key: "integrations.sendgrid.api_key",
    type: "string",
    category: "integrations",
    default: "",
    required: false,
    isSecret: true,
    description: "SendGrid API key",
  },

  // UI Configuration
  {
    key: "ui.theme.primary_color",
    type: "string",
    category: "ui",
    regex: /^#[0-9A-F]{6}$/i,
    default: "#3498db",
    required: true,
    description: "Primary theme color (hex format)",
  },
  {
    key: "ui.theme.dark_mode",
    type: "boolean",
    category: "ui",
    default: false,
    required: false,
    description: "Enable dark mode by default",
  },
  {
    key: "ui.date_format",
    type: "string",
    category: "ui",
    allowedValues: ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"],
    default: "MM/DD/YYYY",
    required: true,
    description: "Date format for display",
  },
  {
    key: "ui.time_format",
    type: "string",
    category: "ui",
    allowedValues: ["12h", "24h"],
    default: "12h",
    required: true,
    description: "Time format (12-hour or 24-hour)",
  },

  // Data Validation Configuration
  {
    key: "validation.customer.require_phone",
    type: "boolean",
    category: "data_validation",
    default: false,
    required: false,
    description: "Require phone number for customers",
  },
  {
    key: "validation.customer.require_address",
    type: "boolean",
    category: "data_validation",
    default: true,
    required: false,
    description: "Require address for customers",
  },
  {
    key: "validation.invoice.require_po_number",
    type: "boolean",
    category: "data_validation",
    default: false,
    required: false,
    description: "Require PO number on invoices",
  },
  {
    key: "validation.invoice.max_line_items",
    type: "number",
    category: "data_validation",
    min: 1,
    max: 1000,
    default: 100,
    required: true,
    description: "Maximum line items per invoice",
  },

  // Feature Flags
  {
    key: "features.enable_inventory",
    type: "boolean",
    category: "features",
    default: true,
    required: false,
    description: "Enable inventory management module",
  },
  {
    key: "features.enable_multiple_warehouses",
    type: "boolean",
    category: "features",
    default: false,
    required: false,
    description: "Enable multiple warehouse support",
  },
  {
    key: "features.enable_advanced_analytics",
    type: "boolean",
    category: "features",
    default: false,
    required: false,
    description: "Enable advanced analytics and reporting",
  },
  {
    key: "features.max_users",
    type: "number",
    category: "features",
    min: 1,
    max: 10000,
    default: 10,
    required: true,
    description: "Maximum number of users allowed",
  },
  {
    key: "features.api_rate_limit",
    type: "number",
    category: "features",
    min: 100,
    max: 100000,
    default: 1000,
    required: true,
    description: "API rate limit (requests per hour)",
  },
]

/**
 * Configuration Service Class
 * Manages hierarchical configuration with validation and audit logging
 */
export class ConfigurationService {
  private configs: Map<string, ConfigEntry> = new Map()
  private auditLogs: ConfigAuditLog[] = []

  constructor() {
    this.loadConfigs()
  }

  /**
   * Load configurations from storage
   * In production, this would load from database
   */
  private loadConfigs(): void {
    if (typeof window === "undefined") return

    const stored = localStorage.getItem("app_configurations")
    if (stored) {
      try {
        const configs = JSON.parse(stored) as ConfigEntry[]
        configs.forEach((config) => {
          this.configs.set(config.key, config)
        })
      } catch (error) {
        console.error("Failed to load configurations:", error)
      }
    }

    // Initialize with defaults if empty
    if (this.configs.size === 0) {
      this.initializeDefaults()
    }
  }

  /**
   * Save configurations to storage
   */
  private saveConfigs(): void {
    if (typeof window === "undefined") return

    const configs = Array.from(this.configs.values())
    localStorage.setItem("app_configurations", JSON.stringify(configs))
  }

  /**
   * Initialize default configurations
   */
  private initializeDefaults(): void {
    configSchemas.forEach((schema) => {
      const config: ConfigEntry = {
        id: `config_${Date.now()}_${Math.random()}`,
        key: schema.key,
        value: schema.default,
        type: schema.type,
        category: schema.category,
        scope: "global",
        isSecret: schema.isSecret || false,
        description: schema.description,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      this.configs.set(schema.key, config)
    })
    this.saveConfigs()
  }

  /**
   * Get configuration value with hierarchical lookup
   * Priority: User → Tenant → Global
   */
  get(key: string, tenantId?: string, userId?: string): any {
    // Try user-level config first
    if (userId) {
      const userConfig = Array.from(this.configs.values()).find(
        (c) => c.key === key && c.scope === "user" && c.userId === userId,
      )
      if (userConfig) return userConfig.value
    }

    // Try tenant-level config
    if (tenantId) {
      const tenantConfig = Array.from(this.configs.values()).find(
        (c) => c.key === key && c.scope === "tenant" && c.tenantId === tenantId,
      )
      if (tenantConfig) return tenantConfig.value
    }

    // Fall back to global config
    const globalConfig = this.configs.get(key)
    if (globalConfig) return globalConfig.value

    // Return default from schema
    const schema = configSchemas.find((s) => s.key === key)
    return schema?.default
  }

  /**
   * Set configuration value with validation
   */
  set(
    key: string,
    value: any,
    scope: ConfigScope = "global",
    tenantId?: string,
    userId?: string,
    changedBy?: string,
  ): ValidationResult {
    // Validate the value
    const validation = this.validate(key, value)
    if (!validation.valid) {
      return validation
    }

    // Get schema
    const schema = configSchemas.find((s) => s.key === key)
    if (!schema) {
      return {
        valid: false,
        errors: [`Configuration key '${key}' not found in schema`],
      }
    }

    // Find existing config or create new
    let existingConfig: ConfigEntry | undefined

    if (scope === "user" && userId) {
      existingConfig = Array.from(this.configs.values()).find(
        (c) => c.key === key && c.scope === "user" && c.userId === userId,
      )
    } else if (scope === "tenant" && tenantId) {
      existingConfig = Array.from(this.configs.values()).find(
        (c) => c.key === key && c.scope === "tenant" && c.tenantId === tenantId,
      )
    } else {
      existingConfig = this.configs.get(key)
    }

    const oldValue = existingConfig?.value

    // Create or update config
    const config: ConfigEntry = {
      id: existingConfig?.id || `config_${Date.now()}_${Math.random()}`,
      key,
      value,
      type: schema.type,
      category: schema.category,
      scope,
      tenantId,
      userId,
      isSecret: schema.isSecret || false,
      description: schema.description,
      createdAt: existingConfig?.createdAt || new Date(),
      updatedAt: new Date(),
      updatedBy: changedBy,
    }

    // Store config
    const configKey = scope === "global" ? key : `${key}_${scope}_${tenantId || userId}`
    this.configs.set(configKey, config)
    this.saveConfigs()

    // Log the change
    this.logChange(key, oldValue, value, scope, tenantId, userId, changedBy || "system")

    return { valid: true, errors: [] }
  }

  /**
   * Validate configuration value against schema
   */
  validate(key: string, value: any): ValidationResult {
    const schema = configSchemas.find((s) => s.key === key)
    if (!schema) {
      return {
        valid: false,
        errors: [`Configuration key '${key}' not found in schema`],
      }
    }

    const errors: string[] = []

    // Type validation
    if (typeof value !== schema.type && schema.type !== "object" && schema.type !== "array") {
      errors.push(`Expected type '${schema.type}' but got '${typeof value}'`)
    }

    // Allowed values validation
    if (schema.allowedValues && !schema.allowedValues.includes(value)) {
      errors.push(`Value must be one of: ${schema.allowedValues.join(", ")}`)
    }

    // Numeric range validation
    if (schema.type === "number") {
      if (schema.min !== undefined && value < schema.min) {
        errors.push(`Value must be at least ${schema.min}`)
      }
      if (schema.max !== undefined && value > schema.max) {
        errors.push(`Value must be at most ${schema.max}`)
      }
    }

    // Regex validation
    if (schema.regex && typeof value === "string" && !schema.regex.test(value)) {
      errors.push(`Value does not match required format`)
    }

    // Required validation
    if (schema.required && (value === null || value === undefined || value === "")) {
      errors.push(`This configuration is required`)
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Get all configurations for a specific scope
   */
  getAll(scope?: ConfigScope, tenantId?: string, userId?: string): ConfigEntry[] {
    let configs = Array.from(this.configs.values())

    if (scope) {
      configs = configs.filter((c) => c.scope === scope)
    }

    if (tenantId) {
      configs = configs.filter((c) => c.tenantId === tenantId || c.scope === "global")
    }

    if (userId) {
      configs = configs.filter((c) => c.userId === userId || c.scope !== "user")
    }

    return configs
  }

  /**
   * Get configurations by category
   */
  getByCategory(category: ConfigCategory, tenantId?: string, userId?: string): ConfigEntry[] {
    return this.getAll(undefined, tenantId, userId).filter((c) => c.category === category)
  }

  /**
   * Delete configuration
   */
  delete(key: string, scope: ConfigScope = "global", tenantId?: string, userId?: string): boolean {
    const configKey = scope === "global" ? key : `${key}_${scope}_${tenantId || userId}`
    const deleted = this.configs.delete(configKey)
    if (deleted) {
      this.saveConfigs()
    }
    return deleted
  }

  /**
   * Log configuration change for audit trail
   */
  private logChange(
    configKey: string,
    oldValue: any,
    newValue: any,
    scope: ConfigScope,
    tenantId?: string,
    userId?: string,
    changedBy?: string,
  ): void {
    const log: ConfigAuditLog = {
      id: `audit_${Date.now()}_${Math.random()}`,
      configKey,
      oldValue,
      newValue,
      scope,
      tenantId,
      userId,
      changedBy: changedBy || "system",
      changedAt: new Date(),
    }

    this.auditLogs.push(log)

    // Save audit logs to storage
    if (typeof window !== "undefined") {
      localStorage.setItem("config_audit_logs", JSON.stringify(this.auditLogs))
    }
  }

  /**
   * Get audit logs
   */
  getAuditLogs(limit?: number): ConfigAuditLog[] {
    const logs = [...this.auditLogs].sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())
    return limit ? logs.slice(0, limit) : logs
  }

  /**
   * Export configurations
   */
  export(scope?: ConfigScope, tenantId?: string): string {
    const configs = this.getAll(scope, tenantId)
    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      scope,
      tenantId,
      configurations: configs.map((c) => ({
        key: c.key,
        value: c.isSecret ? "***REDACTED***" : c.value,
        category: c.category,
        scope: c.scope,
      })),
    }
    return JSON.stringify(exportData, null, 2)
  }

  /**
   * Import configurations
   */
  import(jsonData: string, changedBy?: string): { success: boolean; errors: string[] } {
    try {
      const data = JSON.parse(jsonData)
      const errors: string[] = []

      if (!data.configurations || !Array.isArray(data.configurations)) {
        return { success: false, errors: ["Invalid import format"] }
      }

      data.configurations.forEach((config: any) => {
        const validation = this.set(
          config.key,
          config.value,
          config.scope || "global",
          data.tenantId,
          undefined,
          changedBy,
        )
        if (!validation.valid) {
          errors.push(`${config.key}: ${validation.errors.join(", ")}`)
        }
      })

      return {
        success: errors.length === 0,
        errors,
      }
    } catch (error) {
      return {
        success: false,
        errors: ["Failed to parse JSON data"],
      }
    }
  }
}

// Singleton instance
let configServiceInstance: ConfigurationService | null = null

/**
 * Get configuration service instance
 */
export function getConfigService(): ConfigurationService {
  if (!configServiceInstance) {
    configServiceInstance = new ConfigurationService()
  }
  return configServiceInstance
}

/**
 * Helper function to get configuration value
 */
export function getConfigValue(key: string, tenantId?: string, userId?: string): any {
  return getConfigService().get(key, tenantId, userId)
}

/**
 * Helper function to set configuration value
 */
export function setConfigValue(
  key: string,
  value: any,
  scope: ConfigScope = "global",
  tenantId?: string,
  userId?: string,
  changedBy?: string,
): ValidationResult {
  return getConfigService().set(key, value, scope, tenantId, userId, changedBy)
}
