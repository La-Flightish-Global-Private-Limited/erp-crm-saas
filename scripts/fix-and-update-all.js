const fs = require('fs');
const path = require('path');
const glob = require('glob');

const IMPORTS = `import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"`;

function fixAndUpdate(filePath) {
  if (!fs.existsSync(filePath)) return false;

  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Remove duplicate imports
  const lines = content.split('\n');
  const seen = new Set();
  const cleaned = lines.filter(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('import ')) {
      if (seen.has(trimmed)) return false;
      seen.add(trimmed);
    }
    return true;
  });
  content = cleaned.join('\n');

  // Remove existing new component imports if present
  content = content.replace(/import \{ Modal \} from "@\/components\/ui\/modal"\n?/g, '');
  content = content.replace(/import \{ AdvancedFilters[^\n]+\n?/g, '');
  content = content.replace(/import \{ DataViewControls[^\n]+\n?/g, '');
  content = content.replace(/import \{ DynamicForm[^\n]+\n?/g, '');
  content = content.replace(/import \{ FileUpload[^\n]+\n?/g, '');

  // Find last import statement
  const importLines = content.split('\n');
  let lastImportIndex = -1;
  for (let i = 0; i < importLines.length; i++) {
    if (importLines[i].trim().startsWith('import ')) {
      lastImportIndex = i;
    }
  }

  // Add new imports after last import
  if (lastImportIndex >= 0) {
    importLines.splice(lastImportIndex + 1, 0, '', IMPORTS);
    content = importLines.join('\n');
    modified = true;
  }

  // Fix borders: border -> border-2 (but not border-2 -> border-2-2)
  content = content.replace(/className="([^"]*)"/g, (match, classes) => {
    if (classes.includes('border') && !classes.includes('border-2')) {
      const fixed = classes.replace(/\bborder\b/g, 'border-2');
      return `className="${fixed}"`;
    }
    return match;
  });

  // Add transitions to buttons if missing
  content = content.replace(/<button([^>]*)className="([^"]*)"([^>]*)>/g, (match, before, classes, after) => {
    if (!classes.includes('transition')) {
      return `<button${before}className="${classes} transition-all duration-200"${after}>`;
    }
    return match;
  });

  fs.writeFileSync(filePath, content, 'utf8');
  return modified;
}

// Find all page.tsx files
const files = glob.sync('app/dashboard/**/page.tsx', { cwd: process.cwd() });

console.log(`Found ${files.length} pages\n`);

let updated = 0;
files.forEach(file => {
  try {
    if (fixAndUpdate(file)) {
      console.log(`✅ ${file}`);
      updated++;
    }
  } catch (err) {
    console.log(`❌ ${file}: ${err.message}`);
  }
});

console.log(`\n✅ Updated: ${updated}/${files.length}`);
