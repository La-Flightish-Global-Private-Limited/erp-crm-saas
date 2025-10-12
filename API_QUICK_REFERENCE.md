# API Quick Reference Guide

## Import API Services

```typescript
import { contactsApi, leadsApi, activitiesApi, authApi } from '@/lib/api'
```

## Common Patterns

### 1. Load Data on Component Mount

```typescript
useEffect(() => {
  const loadData = async () => {
    setLoading(true)
    try {
      const data = await contactsApi.getAll()
      setContacts(data)
    } catch (error) {
      console.error('Failed to load:', error)
    } finally {
      setLoading(false)
    }
  }
  
  loadData()
}, [])
```

### 2. Create New Record

```typescript
const handleCreate = async (formData) => {
  try {
    const newRecord = await contactsApi.create(formData)
    setContacts([...contacts, newRecord])
    setModalVisible(false)
  } catch (error) {
    console.error('Failed to create:', error)
    alert('Failed to create record. Please try again.')
  }
}
```

### 3. Update Existing Record

```typescript
const handleUpdate = async (id, formData) => {
  try {
    const updated = await contactsApi.update(id, formData)
    setContacts(contacts.map(c => c.id === id ? updated : c))
    setModalVisible(false)
  } catch (error) {
    console.error('Failed to update:', error)
    alert('Failed to update record. Please try again.')
  }
}
```

### 4. Delete Record

```typescript
const handleDelete = async (id) => {
  if (!confirm('Are you sure?')) return
  
  try {
    await contactsApi.delete(id)
    setContacts(contacts.filter(c => c.id !== id))
  } catch (error) {
    console.error('Failed to delete:', error)
    alert('Failed to delete record. Please try again.')
  }
}
```

### 5. Bulk Delete

```typescript
const handleBulkDelete = async (selectedIds) => {
  if (!confirm(`Delete ${selectedIds.length} records?`)) return
  
  try {
    await Promise.all(selectedIds.map(id => contactsApi.delete(id)))
    setContacts(contacts.filter(c => !selectedIds.includes(c.id)))
    setSelectedIds([])
  } catch (error) {
    console.error('Failed to bulk delete:', error)
    alert('Failed to delete some records. Please try again.')
  }
}
```

### 6. Load Related Data

```typescript
const handleViewDetails = async (contact) => {
  setViewingContact(contact)
  
  try {
    const activities = await activitiesApi.getContactActivities(contact.id)
    setActivities(activities)
  } catch (error) {
    console.error('Failed to load activities:', error)
    setActivities([])
  }
}
```

### 7. Create Related Record

```typescript
const handleAddActivity = async (contactId, activityData) => {
  try {
    const activity = await activitiesApi.createContactActivity(contactId, {
      type: activityData.type,
      title: activityData.title,
      description: activityData.description,
      createdBy: currentUser.id
    })
    
    setActivities([activity, ...activities])
    setModalVisible(false)
  } catch (error) {
    console.error('Failed to create activity:', error)
    alert('Failed to create activity. Please try again.')
  }
}
```

## API Service Methods

### Contacts API

```typescript
// Get all contacts
const contacts = await contactsApi.getAll()

// Get single contact
const contact = await contactsApi.getById(123)

// Create contact
const newContact = await contactsApi.create({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '+1234567890',
  company: 'Acme Inc',
  position: 'CEO'
})

// Update contact
const updated = await contactsApi.update(123, {
  phone: '+0987654321'
})

// Delete contact
await contactsApi.delete(123)
```

### Leads API

```typescript
// Get all leads
const leads = await leadsApi.getAll()

// Get single lead
const lead = await leadsApi.getById(456)

// Create lead
const newLead = await leadsApi.create({
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane@example.com',
  company: 'Tech Corp',
  status: 'new',
  source: 'website',
  value: 50000
})

// Update lead
const updated = await leadsApi.update(456, {
  status: 'qualified'
})

// Delete lead
await leadsApi.delete(456)
```

### Activities API

```typescript
// Get contact activities
const activities = await activitiesApi.getContactActivities('contact_123')

// Create contact activity
const activity = await activitiesApi.createContactActivity('contact_123', {
  type: 'call',
  title: 'Follow-up call',
  description: 'Discussed proposal',
  direction: 'outbound',
  duration: 30,
  createdBy: 'user_1'
})

// Get lead activities
const leadActivities = await activitiesApi.getLeadActivities('lead_456')

// Create lead activity
const leadActivity = await activitiesApi.createLeadActivity('lead_456', {
  type: 'email',
  title: 'Sent proposal',
  description: 'Sent detailed proposal',
  createdBy: 'user_1'
})
```

### Auth API

```typescript
// Login
const { token, user } = await authApi.login({
  email: 'user@example.com',
  password: 'password123'
})

// Register
const { token, user } = await authApi.register({
  email: 'newuser@example.com',
  password: 'password123',
  firstName: 'John',
  lastName: 'Doe'
})

// Logout
authApi.logout()
```

## Error Handling Best Practices

### 1. Always Use Try-Catch

```typescript
try {
  const data = await api.method()
  // Handle success
} catch (error) {
  console.error('Error:', error)
  // Handle error
}
```

### 2. Show User-Friendly Messages

```typescript
catch (error) {
  console.error('Failed to save:', error)
  alert('Failed to save. Please try again.')
}
```

### 3. Use Finally for Cleanup

```typescript
try {
  setLoading(true)
  const data = await api.method()
} catch (error) {
  console.error(error)
} finally {
  setLoading(false)
}
```

### 4. Handle Specific Errors

```typescript
catch (error) {
  if (error.message.includes('unauthorized')) {
    router.push('/auth/login')
  } else if (error.message.includes('not found')) {
    alert('Record not found')
  } else {
    alert('An error occurred')
  }
}
```

## TypeScript Types

### Contact Type

```typescript
interface Contact {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  company?: string
  position?: string
  address?: string
  city?: string
  country?: string
  notes?: string
  createdAt?: string
  updatedAt?: string
}
```

### Lead Type

```typescript
interface Lead {
  id: number
  name: string
  email: string
  phone?: string
  company?: string
  source?: string
  status: string
  score?: number
  notes?: string
  createdAt?: string
  updatedAt?: string
}
```

### Activity Types

```typescript
interface ContactActivity {
  id: string
  contactId: string
  tenantId: string
  type: 'email' | 'call' | 'meeting' | 'note' | 'task' | 'whatsapp' | 'social' | 'status_change'
  title: string
  description: string
  direction?: 'inbound' | 'outbound'
  duration?: number
  metadata?: Record<string, any>
  createdBy: string
  createdAt: string
}

interface LeadActivity {
  id: string
  leadId: string
  tenantId: string
  type: 'email' | 'call' | 'meeting' | 'note' | 'status_change' | 'score_change' | 'assignment'
  title: string
  description: string
  metadata?: Record<string, any>
  createdBy: string
  createdAt: string
}
```

## Common Mistakes to Avoid

### ❌ Don't Forget Async/Await

```typescript
// Wrong
const data = contactsApi.getAll()

// Correct
const data = await contactsApi.getAll()
```

### ❌ Don't Ignore Errors

```typescript
// Wrong
const data = await contactsApi.getAll()

// Correct
try {
  const data = await contactsApi.getAll()
} catch (error) {
  console.error(error)
}
```

### ❌ Don't Use localStorage for Data

```typescript
// Wrong
localStorage.setItem('contacts', JSON.stringify(contacts))

// Correct
await contactsApi.create(contact)
```

### ❌ Don't Forget to Update State

```typescript
// Wrong
await contactsApi.create(contact)

// Correct
const newContact = await contactsApi.create(contact)
setContacts([...contacts, newContact])
```

## Testing API Calls

### Using Browser DevTools

1. Open DevTools (F12)
2. Go to Network tab
3. Filter by "Fetch/XHR"
4. Perform action in app
5. Check request/response

### Check Request

- Method: GET, POST, PUT, DELETE
- URL: Should match API endpoint
- Headers: Should include Authorization token
- Body: Should contain correct data

### Check Response

- Status: 200 (success), 400 (bad request), 401 (unauthorized), 404 (not found), 500 (server error)
- Body: Should contain expected data or error message

## Environment Setup

### .env.local

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### Backend Running

```bash
cd backend/goLang
go run cmd/api/main.go
```

### Frontend Running

```bash
npm run dev
```

---

**Quick Tip:** Always check the browser console and network tab when debugging API issues!
