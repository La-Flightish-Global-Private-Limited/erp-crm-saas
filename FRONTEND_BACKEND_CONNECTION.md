# Frontend-Backend Connection Guide

## ✅ Connection Setup Complete

The frontend and backend are now connected through a REST API architecture.

## Architecture

```
Frontend (Next.js) ←→ API Client ←→ Backend (GoLang + Gin)
     Port 3000                         Port 8080
```

## Files Created

### 1. API Client (`lib/api-client.ts`)
- Base HTTP client with authentication
- Handles JWT token management
- Centralized error handling
- Methods: GET, POST, PUT, DELETE

### 2. API Services (`lib/api/`)
- `auth.ts` - Login, Register, Logout
- `contacts.ts` - CRUD operations for contacts
- `leads.ts` - CRUD operations for leads
- `index.ts` - Export all services

### 3. Environment Configuration
- `.env.example` - Updated with `NEXT_PUBLIC_API_URL`
- `.env.local` - Updated with `NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1`

## Usage Examples

### Authentication
```typescript
import { authApi } from '@/lib/api'

// Login
const response = await authApi.login({
  email: 'user@example.com',
  password: 'password123'
})

if (response.data) {
  console.log('Logged in:', response.data.user)
  // Token is automatically stored
}
```

### Contacts
```typescript
import { contactsApi } from '@/lib/api'

// Get all contacts
const { data, error } = await contactsApi.getAll()

// Create contact
const newContact = await contactsApi.create({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '+1234567890'
})

// Update contact
await contactsApi.update(1, { phone: '+0987654321' })

// Delete contact
await contactsApi.delete(1)
```

### Leads
```typescript
import { leadsApi } from '@/lib/api'

// Get all leads
const { data } = await leadsApi.getAll()

// Create lead
await leadsApi.create({
  name: 'Jane Smith',
  email: 'jane@example.com',
  status: 'new',
  source: 'website'
})
```

## How to Start Both Services

### 1. Start Backend (GoLang)
```bash
cd backend/goLang
go run cmd/api/main.go
```
Backend runs on: `http://localhost:8080`

### 2. Start Frontend (Next.js)
```bash
npm run dev
```
Frontend runs on: `http://localhost:3000`

## API Endpoints (Backend)

### Auth
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

### Contacts (Protected)
- `GET /api/v1/contacts` - Get all contacts
- `GET /api/v1/contacts/:id` - Get contact by ID
- `POST /api/v1/contacts` - Create contact
- `PUT /api/v1/contacts/:id` - Update contact
- `DELETE /api/v1/contacts/:id` - Delete contact

### Leads (Protected)
- `GET /api/v1/leads` - Get all leads
- `GET /api/v1/leads/:id` - Get lead by ID
- `POST /api/v1/leads` - Create lead
- `PUT /api/v1/leads/:id` - Update lead
- `DELETE /api/v1/leads/:id` - Delete lead

## Authentication Flow

1. User logs in via `authApi.login()`
2. Backend returns JWT token
3. Token stored in localStorage
4. All subsequent API calls include token in Authorization header
5. Backend validates token via middleware

## Next Steps to Integrate

### Update Existing Pages

Replace mock data with API calls:

```typescript
// Before (Mock Data)
const contacts = mockContacts

// After (Real API)
const { data: contacts } = await contactsApi.getAll()
```

### Example: Update Contacts Page

```typescript
'use client'
import { useEffect, useState } from 'react'
import { contactsApi, Contact } from '@/lib/api'

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    const { data, error } = await contactsApi.getAll()
    if (data) setContacts(data)
    setLoading(false)
  }

  // Rest of component...
}
```

## Environment Variables

Make sure these are set:

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

**Backend (.env)**
```
PORT=8080
DATABASE_URL=postgresql://user:pass@localhost:5432/erp_crm
JWT_SECRET=your-secret-key
```

## CORS Configuration

Backend already configured to accept requests from `http://localhost:3000`

## Testing Connection

1. Start backend: `cd backend/goLang && go run cmd/api/main.go`
2. Start frontend: `npm run dev`
3. Open browser console
4. Test API:
```javascript
fetch('http://localhost:8080/api/v1/health')
  .then(r => r.json())
  .then(console.log)
```

## Production Deployment

Update environment variables:

**Frontend**
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
```

**Backend**
```
CORS_ORIGIN=https://yourdomain.com
```

## Status

✅ API Client created
✅ Auth service created
✅ Contacts service created
✅ Leads service created
✅ Environment variables configured
⏳ Pages need to be updated to use API (next step)
⏳ Backend needs to be started
⏳ Database needs to be set up
