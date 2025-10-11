const fs = require('fs');
const path = require('path');

const PAGES = [
  'app/dashboard/leads/page.tsx',
  'app/dashboard/vendors/page.tsx',
  'app/dashboard/orders/page.tsx',
  'app/dashboard/quotes/page.tsx',
  'app/dashboard/inventory/page.tsx',
  'app/dashboard/purchase-orders/page.tsx',
  'app/dashboard/sales/page.tsx',
  'app/dashboard/finance/page.tsx',
  'app/dashboard/support/page.tsx',
  'app/dashboard/bookings/page.tsx',
  'app/dashboard/roles/page.tsx',
  'app/dashboard/workflows/page.tsx',
  'app/dashboard/reports/page.tsx',
  'app/dashboard/integrations/page.tsx',
  'app/dashboard/api-management/page.tsx',
  'app/dashboard/partners/page.tsx',
  'app/dashboard/subscriptions/page.tsx',
  'app/dashboard/inbox/page.tsx',
  'app/dashboard/marketplace/page.tsx',
  'app/dashboard/lead-scoring/page.tsx',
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
