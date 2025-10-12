# Frontend-Backend API Integration

## Overview
The frontend has been updated to use the Go backend API instead of localStorage for data persistence.

## API Configuration

### Environment Variables
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### API Client
Location: `lib/api-client.ts`

The API client handles:
- HTTP requests (GET, POST, PUT, DELETE)
- Authentication token management
- Error handling
- Response unwrapping

## API Services

### 1. Authentication (`lib/api/auth.ts`)
```typescript
import { authApi } from '@/lib/api'

// Login
const response = await authApi.login({ email, password })
// Returns: { token, user }

// Register
const response = await authApi.register({ email, password, firstName, lastName })
// Returns: { token, user }

// Logout
authApi.logout()
```

### 2. Contacts (`lib/api/contacts.ts`)
```typescript
import { contactsApi } from '@/lib/api'

// Get all contacts
const contacts = await contactsApi.getAll()

// Get single contact
const contact = await contactsApi.getById(id)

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
const updated = await contactsApi.update(id, { phone: '+0987654321' })

// Delete contact
await contactsApi.delete(id)
```

### 3. Leads (`lib/api/leads.ts`)
```typescript
import { leadsApi } from '@/lib/api'

// Get all leads
const leads = await leadsApi.getAll()

// Get single lead
const lead = await leadsApi.getById(id)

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
const updated = await leadsApi.update(id, { status: 'qualified' })

// Delete lead
await leadsApi.delete(id)
```

### 4. Activities (`lib/api/activities.ts`)
```typescript
import { activitiesApi } from '@/lib/api'

// Get contact activities
const activities = await activitiesApi.getContactActivities(contactId)

// Create contact activity
const activity = await activitiesApi.createContactActivity(contactId, {
  type: 'call',
  title: 'Follow-up call',
  description: 'Discussed proposal details',
  direction: 'outbound',
  duration: 30,
  createdBy: userId
})

// Get lead activities
const leadActivities = await activitiesApi.getLeadActivities(leadId)

// Create lead activity
const leadActivity = await activitiesApi.createLeadActivity(leadId, {
  type: 'email',
  title: 'Sent proposal',
  description: 'Sent detailed proposal document',
  createdBy: userId
})
```

## Updated Pages

### 1. Contacts Page (`app/dashboard/contacts/page.tsx`)
**Changes:**
- ✅ Replaced `getContacts()` with `contactsApi.getAll()`
- ✅ Replaced `saveContact()` with `contactsApi.create()` / `contactsApi.update()`
- ✅ Replaced `deleteContact()` with `contactsApi.delete()`
- ✅ Replaced `getContactActivities()` with `activitiesApi.getContactActivities()`
- ✅ Replaced `saveContactActivity()` with `activitiesApi.createContactActivity()`
- ✅ Added async/await for all API calls
- ✅ Added error handling with try-catch blocks
- ✅ Added user-friendly error messages

### 2. Leads Page (`app/dashboard/leads/page.tsx`)
**Changes:**
- ✅ Replaced `getLeads()` with `leadsApi.getAll()`
- ✅ Replaced `saveLead()` with `leadsApi.create()` / `leadsApi.update()`
- ✅ Replaced `deleteLead()` with `leadsApi.delete()`
- ✅ Added async/await for all API calls
- ✅ Added error handling with try-catch blocks
- ✅ Added user-friendly error messages

## Error Handling

All API calls include proper error handling:

```typescript
try {
  const data = await contactsApi.getAll()
  setContacts(data)
} catch (error) {
  console.error('Failed to load contacts:', error)
  // Optionally show user-friendly error message
  alert('Failed to load contacts. Please try again.')
}
```

## Backend API Endpoints

The backend provides the following endpoints:

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration

### Contacts
- `GET /api/v1/contacts` - Get all contacts
- `GET /api/v1/contacts/:id` - Get single contact
- `POST /api/v1/contacts` - Create contact
- `PUT /api/v1/contacts/:id` - Update contact
- `DELETE /api/v1/contacts/:id` - Delete contact

### Contact Activities
- `GET /api/v1/contacts/:contactId/activities` - Get contact activities
- `POST /api/v1/contacts/:contactId/activities` - Create contact activity

### Leads
- `GET /api/v1/leads` - Get all leads
- `GET /api/v1/leads/:id` - Get single lead
- `POST /api/v1/leads` - Create lead
- `PUT /api/v1/leads/:id` - Update lead
- `DELETE /api/v1/leads/:id` - Delete lead

### Lead Activities
- `GET /api/v1/leads/:leadId/activities` - Get lead activities
- `POST /api/v1/leads/:leadId/activities` - Create lead activity

## Running the Application

### 1. Start the Backend
```bash
cd backend/goLang
go run cmd/api/main.go
```
Backend will run on `http://localhost:8080`

### 2. Start the Frontend
```bash
npm run dev
```
Frontend will run on `http://localhost:3000`

## Testing the Integration

1. **Start both servers** (backend and frontend)
2. **Open browser** to `http://localhost:3000`
3. **Login/Register** to get authentication token
4. **Navigate to Contacts** page
5. **Create a contact** - Data will be saved to PostgreSQL via API
6. **View contact details** - Activities will be loaded from API
7. **Add activity** - Activity will be saved via API
8. **Navigate to Leads** page
9. **Create a lead** - Data will be saved to PostgreSQL via API

## Migration Notes

### What Still Uses localStorage
- Custom field definitions (`contact_custom_fields`)
- User preferences
- UI state (theme, view mode, etc.)

### What Now Uses API
- ✅ All contact data (CRUD operations)
- ✅ All lead data (CRUD operations)
- ✅ All activity data (contact and lead activities)
- ✅ Authentication (login/register)

## Next Steps

To complete the migration, update these pages:
1. Orders page
2. Quotes page
3. Vendors page
4. Customers page
5. Inventory page
6. Products page
7. Invoices page
8. Payments page
9. Subscriptions page
10. Purchase Orders page

Follow the same pattern:
1. Import the appropriate API service
2. Replace localStorage calls with API calls
3. Add async/await
4. Add error handling
5. Update state management

## Troubleshooting

### CORS Issues
If you encounter CORS errors, ensure the backend CORS middleware is configured:
```go
// internal/api/middleware/cors.go
router.Use(middleware.CORS())
```

### Authentication Issues
- Ensure the token is being stored in localStorage
- Check that the Authorization header is being sent
- Verify the token hasn't expired

### Network Errors
- Verify backend is running on port 8080
- Check `NEXT_PUBLIC_API_URL` environment variable
- Ensure PostgreSQL database is running

## API Response Format

All API responses follow this format:

**Success:**
```json
{
  "data": { ... }
}
```

**Error:**
```json
{
  "error": "Error message"
}
```

The API client automatically unwraps the response and throws errors when needed.
