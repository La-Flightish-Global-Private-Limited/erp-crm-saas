"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { defaultExportSecuritySettings, type ExportSecuritySettings, type ExportModule } from "@/lib/export-security"
import { showToast } from "@/lib/toast"

/**
 * Security & Compliance Configuration Page
 *
 * Provides comprehensive security and compliance settings including:
 * - Export security (permissions, audit, encryption, watermarking)
 * - Communication compliance (GDPR, HIPAA, CAN-SPAM)
 * - Privacy management (opt-out, data retention)
 * - Record retention policies
 */

export default function SecurityCompliancePage() {
  const [exportSettings, setExportSettings] = useState<ExportSecuritySettings>(defaultExportSecuritySettings)
  const [loading, setLoading] = useState(false)

  const handleSaveExportSettings = async () => {
    setLoading(true)
    try {
      // TODO: Save to database via API
      await new Promise((resolve) => setTimeout(resolve, 1000))
      showToast("Export security settings saved successfully", "success")
    } catch (error) {
      showToast("Failed to save export security settings", "error")
    } finally {
      setLoading(false)
    }
  }

  const handleToggleModule = (module: ExportModule, type: "encrypt" | "watermark") => {
    if (type === "encrypt") {
      const modules = exportSettings.encryptSensitiveModules.includes(module)
        ? exportSettings.encryptSensitiveModules.filter((m) => m !== module)
        : [...exportSettings.encryptSensitiveModules, module]
      setExportSettings({ ...exportSettings, encryptSensitiveModules: modules })
    } else {
      const modules = exportSettings.watermarkModules.includes(module)
        ? exportSettings.watermarkModules.filter((m) => m !== module)
        : [...exportSettings.watermarkModules, module]
      setExportSettings({ ...exportSettings, watermarkModules: modules })
    }
  }

  const modules: ExportModule[] = [
    "contacts",
    "leads",
    "sales",
    "inventory",
    "orders",
    "finance",
    "vendors",
    "users",
    "reports",
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Security & Compliance</h1>
        <p className="text-muted-foreground mt-2">
          Configure security controls and compliance settings for your organization
        </p>
      </div>

      <Tabs defaultValue="export-security" className="space-y-6">
        <TabsList>
          <TabsTrigger value="export-security">Export Security</TabsTrigger>
          <TabsTrigger value="communication">Communication Compliance</TabsTrigger>
          <TabsTrigger value="privacy">Privacy & Opt-Out</TabsTrigger>
          <TabsTrigger value="retention">Record Retention</TabsTrigger>
        </TabsList>

        <TabsContent value="export-security" className="space-y-6">
          {/* Role-Based Export Permissions */}
          <Card>
            <CardHeader>
              <CardTitle>Role-Based Export Permissions</CardTitle>
              <CardDescription>Control which roles can export data from different modules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Role-Based Exports</Label>
                  <p className="text-sm text-muted-foreground">Require specific permissions to export data</p>
                </div>
                <Switch
                  checked={exportSettings.enableRoleBasedExports}
                  onCheckedChange={(checked) =>
                    setExportSettings({ ...exportSettings, enableRoleBasedExports: checked })
                  }
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Export permissions are managed through the Roles page. Each role can be assigned granular export
                permissions for different modules.
              </p>
            </CardContent>
          </Card>

          {/* Audit Logging */}
          <Card>
            <CardHeader>
              <CardTitle>Export Audit Logging</CardTitle>
              <CardDescription>Track all export activities for compliance and security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Audit Logging</Label>
                  <p className="text-sm text-muted-foreground">
                    Log all export activities with user, timestamp, and data details
                  </p>
                </div>
                <Switch
                  checked={exportSettings.enableAuditLogging}
                  onCheckedChange={(checked) => setExportSettings({ ...exportSettings, enableAuditLogging: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Retain Logs For (Days)</Label>
                <Input
                  type="number"
                  value={exportSettings.retainLogsForDays}
                  onChange={(e) =>
                    setExportSettings({
                      ...exportSettings,
                      retainLogsForDays: Number.parseInt(e.target.value) || 90,
                    })
                  }
                />
                <p className="text-sm text-muted-foreground">
                  Logs older than this will be automatically archived or deleted
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Data Encryption */}
          <Card>
            <CardHeader>
              <CardTitle>Data Encryption</CardTitle>
              <CardDescription>Encrypt sensitive exports for additional security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Encryption</Label>
                  <p className="text-sm text-muted-foreground">Encrypt exports from sensitive modules</p>
                </div>
                <Switch
                  checked={exportSettings.enableEncryption}
                  onCheckedChange={(checked) => setExportSettings({ ...exportSettings, enableEncryption: checked })}
                />
              </div>

              {exportSettings.enableEncryption && (
                <>
                  <div className="space-y-2">
                    <Label>Encryption Algorithm</Label>
                    <Select
                      value={exportSettings.encryptionAlgorithm}
                      onValueChange={(value: "AES-256" | "AES-128") =>
                        setExportSettings({ ...exportSettings, encryptionAlgorithm: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AES-256">AES-256 (Recommended)</SelectItem>
                        <SelectItem value="AES-128">AES-128</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Encrypt Modules</Label>
                    <div className="flex flex-wrap gap-2">
                      {modules.map((module) => (
                        <Badge
                          key={module}
                          variant={exportSettings.encryptSensitiveModules.includes(module) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => handleToggleModule(module, "encrypt")}
                        >
                          {module}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">Click to toggle encryption for each module</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Watermarking */}
          <Card>
            <CardHeader>
              <CardTitle>Document Watermarking</CardTitle>
              <CardDescription>Add watermarks to confidential documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Watermarking</Label>
                  <p className="text-sm text-muted-foreground">Add watermarks to PDF exports from sensitive modules</p>
                </div>
                <Switch
                  checked={exportSettings.enableWatermarking}
                  onCheckedChange={(checked) => setExportSettings({ ...exportSettings, enableWatermarking: checked })}
                />
              </div>

              {exportSettings.enableWatermarking && (
                <>
                  <div className="space-y-2">
                    <Label>Watermark Text</Label>
                    <Input
                      value={exportSettings.watermarkText}
                      onChange={(e) => setExportSettings({ ...exportSettings, watermarkText: e.target.value })}
                      placeholder="CONFIDENTIAL"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Watermark Position</Label>
                    <Select
                      value={exportSettings.watermarkPosition}
                      onValueChange={(value: "top" | "bottom" | "center" | "diagonal") =>
                        setExportSettings({ ...exportSettings, watermarkPosition: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="top">Top</SelectItem>
                        <SelectItem value="bottom">Bottom</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="diagonal">Diagonal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Watermark Opacity ({exportSettings.watermarkOpacity}%)</Label>
                    <Slider
                      value={[exportSettings.watermarkOpacity]}
                      onValueChange={([value]) => setExportSettings({ ...exportSettings, watermarkOpacity: value })}
                      min={10}
                      max={100}
                      step={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Watermark Modules</Label>
                    <div className="flex flex-wrap gap-2">
                      {modules.map((module) => (
                        <Badge
                          key={module}
                          variant={exportSettings.watermarkModules.includes(module) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => handleToggleModule(module, "watermark")}
                        >
                          {module}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">Click to toggle watermarking for each module</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Rate Limiting */}
          <Card>
            <CardHeader>
              <CardTitle>Rate Limiting</CardTitle>
              <CardDescription>Prevent excessive exports and potential data breaches</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Rate Limiting</Label>
                  <p className="text-sm text-muted-foreground">Limit the number of exports per user</p>
                </div>
                <Switch
                  checked={exportSettings.enableRateLimiting}
                  onCheckedChange={(checked) => setExportSettings({ ...exportSettings, enableRateLimiting: checked })}
                />
              </div>

              {exportSettings.enableRateLimiting && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Max Exports Per Hour</Label>
                      <Input
                        type="number"
                        value={exportSettings.maxExportsPerHour}
                        onChange={(e) =>
                          setExportSettings({
                            ...exportSettings,
                            maxExportsPerHour: Number.parseInt(e.target.value) || 20,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Exports Per Day</Label>
                      <Input
                        type="number"
                        value={exportSettings.maxExportsPerDay}
                        onChange={(e) =>
                          setExportSettings({
                            ...exportSettings,
                            maxExportsPerDay: Number.parseInt(e.target.value) || 100,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Max File Size (MB)</Label>
                    <Input
                      type="number"
                      value={exportSettings.maxFileSizeMB}
                      onChange={(e) =>
                        setExportSettings({
                          ...exportSettings,
                          maxFileSizeMB: Number.parseInt(e.target.value) || 50,
                        })
                      }
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveExportSettings} disabled={loading}>
              {loading ? "Saving..." : "Save Export Security Settings"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="communication" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Communication Compliance</CardTitle>
              <CardDescription>Configure compliance settings for business communications</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Communication compliance settings will be implemented here, including GDPR, HIPAA, FINRA, and CAN-SPAM
                compliance configurations.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Privacy & Opt-Out Management</CardTitle>
              <CardDescription>Manage privacy settings and opt-out preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Privacy and opt-out management settings will be implemented here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Record Retention Policies</CardTitle>
              <CardDescription>Configure automated archiving and deletion policies</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Record retention policies will be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
