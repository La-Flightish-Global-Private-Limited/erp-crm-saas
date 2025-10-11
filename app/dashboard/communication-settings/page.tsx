"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { showToast } from "@/lib/toast"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

  getCommunicationSettings,
  saveCommunicationSettings,
  testSMTPConnection,
  sendTestEmail,
  type CommunicationSettings,
  type SMTPConfig,
} from "@/lib/communication-settings"

export default function CommunicationSettingsPage() {
  const [settings, setSettings] = useState<CommunicationSettings>(getCommunicationSettings())
  const [testingConnection, setTestingConnection] = useState(false)
  const [sendingTestEmail, setSendingTestEmail] = useState(false)
  const [testEmailAddress, setTestEmailAddress] = useState("")

  const handleSave = () => {
    saveCommunicationSettings(settings)
    showToast("Communication settings saved successfully", "success")
  }

  const handleTestConnection = async () => {
    setTestingConnection(true)
    try {
      const result = await testSMTPConnection(settings.smtp)
      showToast(result.message, result.success ? "success" : "error")
    } catch (error) {
      showToast("Failed to test SMTP connection", "error")
    } finally {
      setTestingConnection(false)
    }
  }

  const handleSendTestEmail = async () => {
    if (!testEmailAddress) {
      showToast("Please enter an email address", "error")
      return
    }

    setSendingTestEmail(true)
    try {
      const result = await sendTestEmail(testEmailAddress, settings.smtp)
      showToast(result.message, result.success ? "success" : "error")
    } catch (error) {
      showToast("Failed to send test email", "error")
    } finally {
      setSendingTestEmail(false)
    }
  }

  const updateSMTP = (field: keyof SMTPConfig, value: any) => {
    setSettings({
      ...settings,
      smtp: { ...settings.smtp, [field]: value },
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Communication Settings</h1>
        <p className="text-muted-foreground">Configure email, SMS, and notification settings</p>
      </div>

      <Tabs defaultValue="smtp" className="space-y-6">
        <TabsList>
          <TabsTrigger value="smtp">SMTP & Email</TabsTrigger>
          <TabsTrigger value="automation">Automation Rules</TabsTrigger>
          <TabsTrigger value="branding">Email Branding</TabsTrigger>
          <TabsTrigger value="export">Export Settings</TabsTrigger>
          <TabsTrigger value="sms">SMS Gateway</TabsTrigger>
        </TabsList>

        {/* SMTP Configuration */}
        <TabsContent value="smtp" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SMTP Server Configuration</CardTitle>
              <CardDescription>Configure your email server settings for sending automated emails</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtp-server">SMTP Server</Label>
                  <Input
                    id="smtp-server"
                    placeholder="smtp.gmail.com"
                    value={settings.smtp.server}
                    onChange={(e) => updateSMTP("server", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-port">Port</Label>
                  <Input
                    id="smtp-port"
                    type="number"
                    placeholder="587"
                    value={settings.smtp.port}
                    onChange={(e) => updateSMTP("port", Number.parseInt(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-encryption">Encryption</Label>
                  <Select value={settings.smtp.encryption} onValueChange={(value) => updateSMTP("encryption", value)}>
                    <SelectTrigger id="smtp-encryption">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="ssl">SSL</SelectItem>
                      <SelectItem value="tls">TLS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-username">Username</Label>
                  <Input
                    id="smtp-username"
                    placeholder="your-email@example.com"
                    value={settings.smtp.username}
                    onChange={(e) => updateSMTP("username", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtp-password">Password</Label>
                  <Input
                    id="smtp-password"
                    type="password"
                    placeholder="••••••••"
                    value={settings.smtp.password}
                    onChange={(e) => updateSMTP("password", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="from-name">From Name</Label>
                  <Input
                    id="from-name"
                    placeholder="My Company"
                    value={settings.smtp.fromName}
                    onChange={(e) => updateSMTP("fromName", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="from-email">From Email</Label>
                  <Input
                    id="from-email"
                    type="email"
                    placeholder="noreply@example.com"
                    value={settings.smtp.fromEmail}
                    onChange={(e) => updateSMTP("fromEmail", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reply-to">Reply-To Email</Label>
                  <Input
                    id="reply-to"
                    type="email"
                    placeholder="support@example.com"
                    value={settings.smtp.replyToEmail}
                    onChange={(e) => updateSMTP("replyToEmail", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bcc-email">BCC Email (Audit Trail)</Label>
                  <Input
                    id="bcc-email"
                    type="email"
                    placeholder="audit@example.com"
                    value={settings.smtp.bccEmail || ""}
                    onChange={(e) => updateSMTP("bccEmail", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleTestConnection} disabled={testingConnection} variant="outline">
                  {testingConnection ? "Testing..." : "Test Connection"}
                </Button>
                <div className="flex gap-2 flex-1">
                  <Input
                    placeholder="test@example.com"
                    value={testEmailAddress}
                    onChange={(e) => setTestEmailAddress(e.target.value)}
                  />
                  <Button onClick={handleSendTestEmail} disabled={sendingTestEmail} variant="outline">
                    {sendingTestEmail ? "Sending..." : "Send Test Email"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Rules */}
        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Automation Rules</CardTitle>
              <CardDescription>Configure automated email triggers and escalation paths</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {settings.emailAutomation.map((rule, index) => (
                <div key={rule.id} className="flex items-center justify-between p-4 border-2 rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium">{rule.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Trigger: {rule.trigger.replace(/_/g, " ")} | Delay: {rule.delayDays} days | Level:{" "}
                      {rule.escalationLevel}
                    </div>
                  </div>
                  <Switch
                    checked={rule.enabled}
                    onCheckedChange={(checked) => {
                      const updated = [...settings.emailAutomation]
                      updated[index].enabled = checked
                      setSettings({ ...settings, emailAutomation: updated })
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Branding */}
        <TabsContent value="branding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Branding</CardTitle>
              <CardDescription>Customize the look and feel of your automated emails</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="logo-url">Logo URL</Label>
                  <Input
                    id="logo-url"
                    placeholder="https://example.com/logo.png"
                    value={settings.emailBranding.logo}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        emailBranding: { ...settings.emailBranding, logo: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <Input
                    id="primary-color"
                    type="color"
                    value={settings.emailBranding.primaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        emailBranding: { ...settings.emailBranding, primaryColor: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondary-color">Secondary Color</Label>
                  <Input
                    id="secondary-color"
                    type="color"
                    value={settings.emailBranding.secondaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        emailBranding: { ...settings.emailBranding, secondaryColor: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="font-family">Font Family</Label>
                  <Input
                    id="font-family"
                    placeholder="Arial, sans-serif"
                    value={settings.emailBranding.fontFamily}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        emailBranding: { ...settings.emailBranding, fontFamily: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="header-text">Header Text</Label>
                <Input
                  id="header-text"
                  placeholder="Optional header text"
                  value={settings.emailBranding.headerText || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailBranding: { ...settings.emailBranding, headerText: e.target.value },
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="footer-text">Footer Text</Label>
                <Textarea
                  id="footer-text"
                  placeholder="Thank you for your business!"
                  value={settings.emailBranding.footerText || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailBranding: { ...settings.emailBranding, footerText: e.target.value },
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Export Settings */}
        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>PDF Export Settings</CardTitle>
              <CardDescription>Configure PDF generation options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="page-size">Page Size</Label>
                  <Select
                    value={settings.pdfExport.pageSize}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        pdfExport: { ...settings.pdfExport, pageSize: value },
                      })
                    }
                  >
                    <SelectTrigger id="page-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A4">A4</SelectItem>
                      <SelectItem value="Letter">Letter</SelectItem>
                      <SelectItem value="Legal">Legal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orientation">Orientation</Label>
                  <Select
                    value={settings.pdfExport.orientation}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        pdfExport: { ...settings.pdfExport, orientation: value },
                      })
                    }
                  >
                    <SelectTrigger id="orientation">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="compression">Compression Quality</Label>
                  <Select
                    value={settings.pdfExport.compressionQuality}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        pdfExport: { ...settings.pdfExport, compressionQuality: value },
                      })
                    }
                  >
                    <SelectTrigger id="compression">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="include-logo"
                    checked={settings.pdfExport.includeCompanyLogo}
                    onCheckedChange={(checked) =>
                      setSettings({
                        ...settings,
                        pdfExport: { ...settings.pdfExport, includeCompanyLogo: checked },
                      })
                    }
                  />
                  <Label htmlFor="include-logo">Include Company Logo</Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="header-content">Header Content</Label>
                <Input
                  id="header-content"
                  placeholder="{companyName} | {documentType} #{documentNumber}"
                  value={settings.pdfExport.headerContent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pdfExport: { ...settings.pdfExport, headerContent: e.target.value },
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="footer-content">Footer Content</Label>
                <Input
                  id="footer-content"
                  placeholder="Page {pageNumber} of {totalPages}"
                  value={settings.pdfExport.footerContent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pdfExport: { ...settings.pdfExport, footerContent: e.target.value },
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="watermark">Watermark Text (Optional)</Label>
                <Input
                  id="watermark"
                  placeholder="CONFIDENTIAL"
                  value={settings.pdfExport.watermark || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pdfExport: { ...settings.pdfExport, watermark: e.target.value },
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Excel/CSV Export Settings</CardTitle>
              <CardDescription>Configure spreadsheet export options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="delimiter">CSV Delimiter</Label>
                  <Select
                    value={settings.excelCsvExport.defaultDelimiter}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        excelCsvExport: { ...settings.excelCsvExport, defaultDelimiter: value },
                      })
                    }
                  >
                    <SelectTrigger id="delimiter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comma">Comma (,)</SelectItem>
                      <SelectItem value="semicolon">Semicolon (;)</SelectItem>
                      <SelectItem value="tab">Tab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="encoding">Character Encoding</Label>
                  <Select
                    value={settings.excelCsvExport.encoding}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        excelCsvExport: { ...settings.excelCsvExport, encoding: value },
                      })
                    }
                  >
                    <SelectTrigger id="encoding">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTF-8">UTF-8</SelectItem>
                      <SelectItem value="ISO-8859-1">ISO-8859-1</SelectItem>
                      <SelectItem value="Windows-1252">Windows-1252</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date-format">Date Format</Label>
                  <Input
                    id="date-format"
                    placeholder="YYYY-MM-DD"
                    value={settings.excelCsvExport.dateFormat}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        excelCsvExport: { ...settings.excelCsvExport, dateFormat: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="number-format">Number Format</Label>
                  <Input
                    id="number-format"
                    placeholder="#,##0.00"
                    value={settings.excelCsvExport.numberFormat}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        excelCsvExport: { ...settings.excelCsvExport, numberFormat: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="include-headers"
                    checked={settings.excelCsvExport.includeHeaders}
                    onCheckedChange={(checked) =>
                      setSettings({
                        ...settings,
                        excelCsvExport: { ...settings.excelCsvExport, includeHeaders: checked },
                      })
                    }
                  />
                  <Label htmlFor="include-headers">Include Column Headers</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMS Gateway */}
        <TabsContent value="sms" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SMS Gateway Configuration</CardTitle>
              <CardDescription>Configure SMS provider for text message notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sms-provider">SMS Provider</Label>
                  <Select
                    value={settings.smsGateway.provider}
                    onValueChange={(value: any) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, provider: value },
                      })
                    }
                  >
                    <SelectTrigger id="sms-provider">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="twilio">Twilio</SelectItem>
                      <SelectItem value="plivo">Plivo</SelectItem>
                      <SelectItem value="messagebird">MessageBird</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="from-number">From Number</Label>
                  <Input
                    id="from-number"
                    placeholder="+1234567890"
                    value={settings.smsGateway.fromNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, fromNumber: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="api-key">API Key</Label>
                  <Input
                    id="api-key"
                    type="password"
                    placeholder="••••••••"
                    value={settings.smsGateway.apiKey}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, apiKey: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="api-secret">API Secret</Label>
                  <Input
                    id="api-secret"
                    type="password"
                    placeholder="••••••••"
                    value={settings.smsGateway.apiSecret}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, apiSecret: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="char-limit">Character Limit</Label>
                  <Input
                    id="char-limit"
                    type="number"
                    value={settings.smsGateway.characterLimit}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, characterLimit: Number.parseInt(e.target.value) },
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost-per-message">Cost Per Message</Label>
                  <Input
                    id="cost-per-message"
                    type="number"
                    step="0.01"
                    value={settings.smsGateway.costPerMessage}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, costPerMessage: Number.parseFloat(e.target.value) },
                      })
                    }
                  />
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="track-delivery"
                    checked={settings.smsGateway.trackDelivery}
                    onCheckedChange={(checked) =>
                      setSettings({
                        ...settings,
                        smsGateway: { ...settings.smsGateway, trackDelivery: checked },
                      })
                    }
                  />
                  <Label htmlFor="track-delivery">Track Delivery Status</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
          Save All Settings
        </Button>
      </div>
    </div>
  )
}
