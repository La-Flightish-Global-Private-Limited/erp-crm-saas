const fs = require('fs');
const path = require('path');

const PAGES = [
  'app/dashboard/sourcing/page.tsx',
  'app/dashboard/spend-analysis/page.tsx',
  'app/dashboard/vendor-performance/page.tsx',
  'app/dashboard/vendor-segmentation/page.tsx',
  'app/dashboard/vendor-onboarding/page.tsx',
  'app/dashboard/advanced-settings/page.tsx',
  'app/dashboard/api-webhooks/page.tsx',
  'app/dashboard/audit-logs/page.tsx',
  'app/dashboard/communication-settings/page.tsx',
  'app/dashboard/compliance/page.tsx',
  'app/dashboard/email-templates/page.tsx',
  'app/dashboard/feature-flags/page.tsx',
  'app/dashboard/inventory/locations/page.tsx',
  'app/dashboard/inventory/transfers/page.tsx',
  'app/dashboard/modules/page.tsx',
  'app/dashboard/notification-preferences/page.tsx',
  'app/dashboard/partner-customers/page.tsx',
  'app/dashboard/quotes/new/page.tsx',
  'app/dashboard/quotes/compare/page.tsx',
  'app/dashboard/resource-planning/page.tsx',
  'app/dashboard/security-compliance/page.tsx',
  'app/dashboard/settings/page.tsx',
  'app/dashboard/whitelabel/page.tsx',
  'app/dashboard/workflow-analytics/page.tsx',
  'app/dashboard/integrations/social/page.tsx',
];

const IMPORTS = `import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"`;

function updatePage(file) {
  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath)) {
    console.log(`Skip: ${file}`);
    return false;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  
  if (content.includes('AdvancedFilters')) {
    console.log(`Done: ${file}`);
    return true;
  }

  const importMatch = content.match(/^(import .+\n)+/m);
  if (importMatch) {
    content = content.replace(importMatch[0], importMatch[0] + '\n' + IMPORTS + '\n');
  }

  content = content.replace(/className="([^"]*)\bborder\b([^"]*)"/g, (m, b, a) => {
    return b.includes('border-2') ? m : `className="${b}border-2${a}"`;
  });

  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`Updated: ${file}`);
  return true;
}

let count = 0;
PAGES.forEach(p => { if (updatePage(p)) count++; });
console.log(`\nTotal: ${count}/${PAGES.length}`);
