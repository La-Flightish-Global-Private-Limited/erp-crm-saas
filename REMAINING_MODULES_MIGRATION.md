# Remaining Modules Migration Checklist

## Overview
This document provides a step-by-step guide to migrate the remaining modules from localStorage to the API.

## Migration Status

### ✅ Completed Modules
- [x] Contacts (`app/dashboard/contacts/page.tsx`)
- [x] Leads (`app/dashboard/leads/page.tsx`)
- [x] Contact Activities
- [x] Lead Activities

### 🔄 Pending Modules

#### High Priority
- [ ] Orders (`app/dashboard/orders/page.tsx`)
- [ ] Quotes (`app/dashboard/quotes/page.tsx`)
- [ ] Vendors (`app/dashboard/vendors/page.tsx`)
- [ ] Customers (`app/dashboard/customers/page.tsx`)

#### Medium Priority
- [ ] Inventory (`app/dashboard/inventory/page.tsx`)
- [ ] Products (`app/dashboard/products/page.tsx`)
- [ ] Invoices (`app/dashboard/invoices/page.tsx`)
- [ ] Payments (`app/dashboard/payments/page.tsx`)

#### Lower Priority
- [ ] Subscriptions (`app/dashboard/subscriptions/page.tsx`)
- [ ] Purchase Orders (`app/dashboard/purchase-orders/page.tsx`)
- [ ] Workflows (`app/dashboard/workflows/page.tsx`)
- [ ] Notifications (`app/dashboard/notifications/page.tsx`)

## Migration Steps for Each Module

### Step 1: Create API Service

Create `lib/api/[module].ts`:

```typescript
import { apiClient } from '../api-client'

export interface [Module] {
  id: number
  // Add fields based on backend model
  createdAt?: string
  updatedAt?: string
}

export const [module]Api = {
  getAll: async () => {
    const response = await apiClient.get<[Module][]>('/[modules]')
    if (response.error) throw new Error(response.error)
    return response.data || []
  },

  getById: async (id: number) => {
    const response = await apiClient.get<[Module]>(`/[modules]/${id}`)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  create: async (data: Omit<[Module], 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<[Module]>('/[modules]', data)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  update: async (id: number, data: Partial<[Module]>) => {
    const response = await apiClient.put<[Module]>(`/[modules]/${id}`, data)
    if (response.error) throw new Error(response.error)
    return response.data!
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/[modules]/${id}`)
    if (response.error) throw new Error(response.error)
  },
}
```

### Step 2: Export from Index

Update `lib/api/index.ts`:

```typescript
export * from './[module]'
```

### Step 3: Update Page Component

In `app/dashboard/[module]/page.tsx`:

#### 3.1 Update Imports

```typescript
// Remove
import { get[Modules], save[Module], delete[Module] } from '@/lib/crm'

// Add
import { [module]Api } from '@/lib/api'
import { type [Module] } from '@/lib/crm' // Keep type if needed
```

#### 3.2 Update Load Function

```typescript
// Before
const load[Modules] = (tenantId: string) => {
  setLoading(true)
  const data = get[Modules](tenantId)
  set[Modules](data)
  setLoading(false)
}

// After
const load[Modules] = async (tenantId: string) => {
  setLoading(true)
  try {
    const data = await [module]Api.getAll()
    set[Modules](data)
  } catch (error) {
    console.error('Failed to load [modules]:', error)
  } finally {
    setLoading(false)
  }
}
```

#### 3.3 Update Create/Update Function

```typescript
// Before
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  const [module] = editingItem ? { ...editingItem, ...formData } : { id: Date.now(), ...formData }
  save[Module]([module])
  setModalVisible(false)
  load[Modules](currentUser.tenantId)
}

// After
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  try {
    if (editingItem) {
      await [module]Api.update(editingItem.id, formData)
    } else {
      await [module]Api.create(formData)
    }
    setModalVisible(false)
    load[Modules](currentUser.tenantId)
  } catch (error) {
    console.error('Failed to save [module]:', error)
    alert('Failed to save. Please try again.')
  }
}
```

#### 3.4 Update Delete Function

```typescript
// Before
const handleDelete = (id: string) => {
  if (confirm('Are you sure?')) {
    delete[Module](id)
    load[Modules](currentUser.tenantId)
  }
}

// After
const handleDelete = async (id: string) => {
  if (confirm('Are you sure?')) {
    try {
      await [module]Api.delete(Number(id))
      load[Modules](currentUser.tenantId)
    } catch (error) {
      console.error('Failed to delete:', error)
      alert('Failed to delete. Please try again.')
    }
  }
}
```

#### 3.5 Update Bulk Delete Function

```typescript
// Before
const handleBulkDelete = () => {
  if (confirm(`Delete ${selectedIds.length} items?`)) {
    selectedIds.forEach(id => delete[Module](id))
    setSelectedIds([])
    load[Modules](currentUser.tenantId)
  }
}

// After
const handleBulkDelete = async () => {
  if (confirm(`Delete ${selectedIds.length} items?`)) {
    try {
      await Promise.all(selectedIds.map(id => [module]Api.delete(Number(id))))
      setSelectedIds([])
      load[Modules](currentUser.tenantId)
    } catch (error) {
      console.error('Failed to bulk delete:', error)
      alert('Failed to delete some items. Please try again.')
    }
  }
}
```

### Step 4: Test the Module

- [ ] Load list of items
- [ ] Create new item
- [ ] Edit existing item
- [ ] Delete single item
- [ ] Bulk delete items
- [ ] Search/filter items
- [ ] Sort items
- [ ] Export items
- [ ] View item details (if applicable)

### Step 5: Verify Backend

Ensure backend has corresponding endpoints:
- [ ] `GET /api/v1/[modules]`
- [ ] `GET /api/v1/[modules]/:id`
- [ ] `POST /api/v1/[modules]`
- [ ] `PUT /api/v1/[modules]/:id`
- [ ] `DELETE /api/v1/[modules]/:id`

## Module-Specific Notes

### Orders Module
- Requires order items (line items)
- May need nested API calls
- Consider order status workflow

### Quotes Module
- Similar to orders
- May need quote approval workflow
- Consider quote expiration

### Vendors Module
- May have vendor contacts
- Consider vendor ratings/reviews
- May need vendor documents

### Customers Module
- Similar to contacts
- May have customer orders
- Consider customer credit limits

### Inventory Module
- Requires stock tracking
- May need location management
- Consider inventory adjustments

### Products Module
- May have product variants
- Consider product categories
- May need product images

### Invoices Module
- Related to orders
- May need payment tracking
- Consider invoice status

### Payments Module
- Related to invoices
- May need payment gateway integration
- Consider payment methods

### Subscriptions Module
- Recurring billing
- May need subscription plans
- Consider subscription status

### Purchase Orders Module
- Similar to orders
- Related to vendors
- Consider PO approval workflow

## Common Issues and Solutions

### Issue: Type Mismatch
**Solution:** Update TypeScript interfaces to match backend models

### Issue: ID Type Mismatch (string vs number)
**Solution:** Convert IDs when calling API: `Number(id)` or `id.toString()`

### Issue: Missing Fields
**Solution:** Add optional fields with `?` or provide default values

### Issue: Nested Objects
**Solution:** Create separate API calls for nested resources

### Issue: Authentication Errors
**Solution:** Ensure token is set: `apiClient.setToken(token)`

## Testing Checklist

For each migrated module:

### Functional Testing
- [ ] CRUD operations work
- [ ] Error messages display correctly
- [ ] Loading states work
- [ ] Empty states display
- [ ] Pagination works (if applicable)
- [ ] Filters work
- [ ] Search works
- [ ] Sort works

### Integration Testing
- [ ] Data persists after page refresh
- [ ] Data syncs across browser tabs
- [ ] Related data loads correctly
- [ ] Cascading deletes work (if applicable)

### Error Testing
- [ ] Network errors handled
- [ ] Validation errors displayed
- [ ] 404 errors handled
- [ ] 401 errors redirect to login
- [ ] 500 errors show user-friendly message

## Performance Considerations

### Optimization Tips
1. **Debounce search inputs** to reduce API calls
2. **Implement pagination** for large datasets
3. **Cache frequently accessed data** in state
4. **Use optimistic updates** for better UX
5. **Implement infinite scroll** for long lists

### Example: Debounced Search

```typescript
import { useDebounce } from '@/hooks/use-debounce'

const [searchTerm, setSearchTerm] = useState('')
const debouncedSearch = useDebounce(searchTerm, 500)

useEffect(() => {
  if (debouncedSearch) {
    searchItems(debouncedSearch)
  }
}, [debouncedSearch])
```

## Documentation

After migrating each module:
1. Update API documentation
2. Add module to completed list
3. Document any special considerations
4. Update test coverage

## Support

If you encounter issues:
1. Check backend logs
2. Check browser console
3. Verify API endpoints
4. Test with Postman/curl
5. Check database records

---

**Remember:** Follow the same pattern used for Contacts and Leads modules. Consistency is key!
