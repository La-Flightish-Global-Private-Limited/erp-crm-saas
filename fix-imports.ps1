# PowerShell script to fix broken import statements

$files = @(
    "app\dashboard\api-webhooks\page.tsx",
    "app\dashboard\audit-logs\page.tsx",
    "app\dashboard\bookings\page.tsx",
    "app\dashboard\communication-settings\page.tsx",
    "app\dashboard\compliance\page.tsx",
    "app\dashboard\contacts\page.tsx",
    "app\dashboard\email-templates\page.tsx",
    "app\dashboard\feature-flags\page.tsx",
    "app\dashboard\finance\page.tsx",
    "app\dashboard\inbox\page.tsx",
    "app\dashboard\integrations\page.tsx",
    "app\dashboard\integrations\social\page.tsx",
    "app\dashboard\inventory\locations\page.tsx",
    "app\dashboard\inventory\page.tsx",
    "app\dashboard\inventory\transfers\page.tsx",
    "app\dashboard\lead-scoring\page.tsx",
    "app\dashboard\leads\page.tsx",
    "app\dashboard\marketplace\page.tsx",
    "app\dashboard\modules\page.tsx",
    "app\dashboard\modules\[id]\page.tsx",
    "app\dashboard\notification-preferences\page.tsx",
    "app\dashboard\orders\page.tsx",
    "app\dashboard\partner-customers\page.tsx",
    "app\dashboard\partner-customers\[customerId]\page.tsx",
    "app\dashboard\partners\page.tsx",
    "app\dashboard\purchase-orders\page.tsx",
    "app\dashboard\quotes\compare\page.tsx",
    "app\dashboard\quotes\new\page.tsx",
    "app\dashboard\quotes\page.tsx",
    "app\dashboard\quotes\[id]\page.tsx",
    "app\dashboard\reports\page.tsx",
    "app\dashboard\resource-planning\page.tsx",
    "app\dashboard\roles\page.tsx",
    "app\dashboard\sales\page.tsx",
    "app\dashboard\security-compliance\page.tsx",
    "app\dashboard\settings\page.tsx",
    "app\dashboard\sourcing\page.tsx",
    "app\dashboard\spend-analysis\page.tsx",
    "app\dashboard\subscriptions\page.tsx",
    "app\dashboard\support\page.tsx",
    "app\dashboard\users\page.tsx",
    "app\dashboard\vendor-performance\page.tsx",
    "app\dashboard\vendor-segmentation\page.tsx",
    "app\dashboard\vendors\page.tsx",
    "app\dashboard\whitelabel\page.tsx",
    "app\dashboard\whitelabel\[partnerId]\page.tsx",
    "app\dashboard\workflow-analytics\page.tsx",
    "app\dashboard\workflows\page.tsx"
)

foreach ($file in $files) {
    $fullPath = "c:\Users\mydea\Downloads\erp-crm-saas\$file"
    if (Test-Path $fullPath) {
        Write-Host "Processing: $file"
        $content = Get-Content $fullPath -Raw
        
        # Fix pattern: "import { \n\nimport { Modal" -> "import { Modal"
        $content = $content -replace '(?m)^import \{\s*\n\s*\nimport \{ Modal', 'import { Modal'
        
        # Fix pattern: "import { \n\nimport {" -> "import {"
        $content = $content -replace '(?m)^import \{\s*\n\s*\nimport \{', 'import {'
        
        Set-Content $fullPath $content -NoNewline
        Write-Host "Fixed: $file"
    }
}

Write-Host "Done!"
