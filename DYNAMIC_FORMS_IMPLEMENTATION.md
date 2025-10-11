# Dynamic Forms & File Upload - Complete Implementation Guide

## ✅ Components Created

### 1. DynamicForm Component
**File:** `components/ui/dynamic-form.tsx`

**Features:**
- ✅ Editable field labels (click edit icon)
- ✅ Add custom fields dynamically
- ✅ Remove custom fields
- ✅ Multiple field types: text, email, tel, number, date, select, textarea, file
- ✅ Required field validation
- ✅ File upload support within form
- ✅ Persistent storage of custom fields

**Usage:**
```tsx
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"

const [fields, setFields] = useState<DynamicField[]>([
  { id: "name", label: "Full Name", type: "text", required: true },
  { id: "email", label: "Email Address", type: "email", required: true },
  { id: "phone", label: "Phone Number", type: "tel", required: false },
])

const [values, setValues] = useState({})

<DynamicForm
  fields={fields}
  values={values}
  onChange={setValues}
  onFieldsChange={(newFields) => {
    setFields(newFields)
    localStorage.setItem('custom_fields', JSON.stringify(newFields))
  }}
  allowCustomFields={true}
  allowLabelEdit={true}
  allowFileUpload={true}
/>
```

### 2. FileUpload Component
**File:** `components/ui/file-upload.tsx`

**Features:**
- ✅ Drag and drop support
- ✅ Multiple file upload
- ✅ File size validation (configurable max size)
- ✅ File type validation (accept attribute)
- ✅ Image preview
- ✅ File list with download/remove
- ✅ Progress indication
- ✅ Max files limit

**Usage:**
```tsx
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"

const [files, setFiles] = useState<UploadedFile[]>([])

<FileUpload
  value={files}
  onChange={setFiles}
  maxFiles={10}
  maxSize={10} // MB
  accept="image/*,application/pdf"
  multiple={true}
  showPreview={true}
/>
```

## 📋 Implementation Steps for Any Page

### Step 1: Import Components
```tsx
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
```

### Step 2: Add State
```tsx
const [dynamicFields, setDynamicFields] = useState<DynamicField[]>([])
const [formValues, setFormValues] = useState<Record<string, any>>({})
const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
```

### Step 3: Initialize Fields
```tsx
useEffect(() => {
  // Define base fields
  const baseFields: DynamicField[] = [
    { id: "firstName", label: "First Name", type: "text", required: true },
    { id: "lastName", label: "Last Name", type: "text", required: true },
    { id: "email", label: "Email", type: "email", required: true },
    { id: "phone", label: "Phone", type: "tel", required: false },
  ]
  
  // Load saved custom fields from localStorage
  const savedFields = localStorage.getItem('page_dynamic_fields')
  if (savedFields) {
    setDynamicFields(JSON.parse(savedFields))
  } else {
    setDynamicFields(baseFields)
  }
}, [])
```

### Step 4: Add to Form
```tsx
<Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add/Edit Item">
  <form onSubmit={handleSubmit}>
    {/* Dynamic Form with editable labels */}
    <DynamicForm
      fields={dynamicFields}
      values={formValues}
      onChange={setFormValues}
      onFieldsChange={(fields) => {
        setDynamicFields(fields)
        localStorage.setItem('page_dynamic_fields', JSON.stringify(fields))
      }}
      allowCustomFields={true}
      allowLabelEdit={true}
      allowFileUpload={false}
    />
    
    {/* Separate File Upload Section */}
    <div className="mt-6">
      <label className="block text-sm font-medium mb-2">Attachments</label>
      <FileUpload
        value={uploadedFiles}
        onChange={setUploadedFiles}
        maxFiles={5}
        maxSize={10}
        multiple={true}
        showPreview={true}
      />
    </div>
    
    <div className="flex justify-end gap-3 mt-6">
      <button type="button" onClick={() => setModalOpen(false)}>Cancel</button>
      <button type="submit">Save</button>
    </div>
  </form>
</Modal>
```

### Step 5: Handle Submit
```tsx
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  
  const data = {
    ...formValues,
    files: uploadedFiles,
    customFields: dynamicFields.filter(f => f.editable).map(f => ({
      id: f.id,
      label: f.label,
      value: formValues[f.id]
    }))
  }
  
  // Save data
  saveData(data)
}
```

## 🎯 Features Explained

### Editable Labels
1. Click the edit icon (✏️) next to any field label
2. Type new label name
3. Press Enter or click outside to save
4. Label is automatically updated in the form

### Add Custom Fields
1. Click "Add Custom Field" button at bottom of form
2. Enter field label name
3. Click field type button (Text, Email, Phone, Number, Date, Textarea, File Upload)
4. New field appears in form immediately
5. Custom fields are saved to localStorage

### Remove Custom Fields
1. Click trash icon (🗑️) next to custom field
2. Field is removed from form
3. Associated data is cleared

### File Upload
1. Click upload area or drag files
2. Multiple files supported
3. Shows file name, size, and upload date
4. Preview for images
5. Download or remove individual files

## 📄 Pages to Update

### High Priority:
- [x] contacts/page.tsx - **READY TO IMPLEMENT**
- [ ] users/page.tsx
- [ ] leads/page.tsx
- [ ] vendors/page.tsx
- [ ] orders/page.tsx
- [ ] quotes/page.tsx
- [ ] inventory/page.tsx

### Medium Priority:
- [ ] purchase-orders/page.tsx
- [ ] invoices/page.tsx
- [ ] support/page.tsx
- [ ] workflows/page.tsx

## 🔧 Customization Options

### Disable Features
```tsx
<DynamicForm
  allowCustomFields={false}  // Disable adding custom fields
  allowLabelEdit={false}     // Disable label editing
  allowFileUpload={false}    // Disable file upload in form
/>
```

### File Upload Restrictions
```tsx
<FileUpload
  maxFiles={3}                    // Max 3 files
  maxSize={5}                     // Max 5MB per file
  accept="image/*"                // Only images
  multiple={false}                // Single file only
  showPreview={false}             // Hide image preview
/>
```

### Custom Field Types
Available types:
- `text` - Single line text
- `email` - Email with validation
- `tel` - Phone number
- `number` - Numeric input
- `date` - Date picker
- `select` - Dropdown (requires options array)
- `textarea` - Multi-line text
- `file` - File upload

## 💾 Data Storage

### Custom Fields Storage
```tsx
// Save custom fields
localStorage.setItem('page_dynamic_fields', JSON.stringify(fields))

// Load custom fields
const savedFields = localStorage.getItem('page_dynamic_fields')
const fields = savedFields ? JSON.parse(savedFields) : defaultFields
```

### File Storage
Files are stored as objects with:
- `id` - Unique identifier
- `name` - File name
- `size` - File size in bytes
- `type` - MIME type
- `url` - Object URL for preview/download
- `uploadedAt` - Upload timestamp

## 🎨 Styling

All components use:
- Tailwind CSS classes
- CSS variables for theming
- `border-2` for better visibility
- `transition-all duration-200` for smooth animations
- Theme-aware colors (light/dark mode)

## ⚡ Performance

- Lazy loading of file previews
- Efficient re-renders with React state
- LocalStorage for persistence
- Object URLs for file handling
- Cleanup on component unmount

## 🔒 Validation

### Built-in Validation:
- Required fields
- Email format
- File size limits
- File count limits
- File type restrictions

### Custom Validation:
```tsx
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  
  // Custom validation
  if (!formValues.firstName) {
    alert("First name is required")
    return
  }
  
  if (uploadedFiles.length === 0) {
    alert("Please upload at least one file")
    return
  }
  
  // Submit
  saveData(formValues, uploadedFiles)
}
```

## 📱 Mobile Support

- Touch-friendly drag and drop
- Responsive grid layouts
- Large tap targets (44x44px minimum)
- Mobile-optimized file picker
- Collapsible sections on small screens

## 🚀 Next Steps

1. Update contacts page (implementation ready)
2. Test label editing functionality
3. Test custom field addition/removal
4. Test file upload with drag-drop
5. Verify localStorage persistence
6. Apply to other pages using the pattern above
