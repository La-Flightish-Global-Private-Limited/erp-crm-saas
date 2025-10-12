# Backend Architecture Explanation

## Current Setup: **Separate GoLang Backend**

The project uses a **separate standalone GoLang backend**, NOT Next.js API routes.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│                   Port: 3000                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  React Components (app/dashboard/*)                    │ │
│  │  - Contacts Page                                       │ │
│  │  - Leads Page                                          │ │
│  │  - Orders Page                                         │ │
│  │  - etc.                                                │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  API Client (lib/api-client.ts)                        │ │
│  │  - Handles HTTP requests                               │ │
│  │  - Token management                                    │ │
│  │  - Error handling                                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  API Services (lib/api/*)                              │ │
│  │  - contactsApi, leadsApi, ordersApi, etc.              │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          ↓
                    HTTP Requests
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              GoLang Backend (Gin Framework)                  │
│                   Port: 8080                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Routes (internal/api/routes/routes.go)                │ │
│  │  - /api/v1/contacts                                    │ │
│  │  - /api/v1/leads                                       │ │
│  │  - /api/v1/orders                                      │ │
│  │  - etc.                                                │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Handlers (internal/api/handlers/*)                    │ │
│  │  - contacts.go, leads.go, orders.go, etc.              │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Models (internal/models/*)                            │ │
│  │  - GORM models for database                            │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  PostgreSQL Database                         │
│                   Port: 5432                                 │
└─────────────────────────────────────────────────────────────┘
```

## Why Separate GoLang Backend?

### ✅ Advantages

1. **Performance**
   - Go is faster than Node.js for API operations
   - Better concurrency handling
   - Lower memory footprint

2. **Type Safety**
   - Strong typing in Go
   - Compile-time error checking
   - Better for large-scale applications

3. **Scalability**
   - Easy to scale horizontally
   - Can deploy backend independently
   - Better resource management

4. **Separation of Concerns**
   - Frontend and backend can be developed independently
   - Different teams can work on each
   - Easier to maintain

5. **Database Performance**
   - GORM (Go ORM) is efficient
   - Better connection pooling
   - Optimized queries

## File Structure

### Frontend (Next.js)
```
app/
├── dashboard/
│   ├── contacts/page.tsx      # Uses contactsApi
│   ├── leads/page.tsx         # Uses leadsApi
│   ├── orders/page.tsx        # Uses ordersApi
│   └── ...
lib/
├── api-client.ts              # HTTP client
├── api/
│   ├── index.ts               # Exports all APIs
│   ├── contacts.ts            # contactsApi
│   ├── leads.ts               # leadsApi
│   ├── orders.ts              # ordersApi
│   └── ...
```

### Backend (GoLang)
```
backend/goLang/
├── cmd/api/main.go            # Entry point
├── internal/
│   ├── api/
│   │   ├── handlers/          # Request handlers
│   │   │   ├── contacts.go
│   │   │   ├── leads.go
│   │   │   └── ...
│   │   ├── middleware/        # Auth, CORS, etc.
│   │   └── routes/
│   │       └── routes.go      # Route definitions
│   ├── config/
│   │   └── database.go        # DB connection
│   └── models/                # Database models
│       ├── contact.go
│       ├── lead.go
│       └── ...
```

## Next.js API Routes (app/api/*)

These are **NOT being used** for the main application data. They exist but are:
- Legacy/mock endpoints
- For demo purposes
- Will be removed/deprecated

The frontend now connects directly to the GoLang backend.

## Configuration

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### Backend (.env)
```env
PORT=8080
DATABASE_URL=postgresql://user:password@localhost:5432/erp_crm
JWT_SECRET=your-secret-key
```

## Running the Application

### 1. Start PostgreSQL Database
```bash
# Using Docker
docker run -d \
  --name postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=erp_crm \
  -p 5432:5432 \
  postgres:15
```

### 2. Start GoLang Backend
```bash
cd backend/goLang
go run cmd/api/main.go
```
Backend runs on: `http://localhost:8080`

### 3. Start Next.js Frontend
```bash
npm run dev
```
Frontend runs on: `http://localhost:3000`

## API Communication Flow

### Example: Creating a Contact

1. **User Action**
   ```typescript
   // In contacts page
   const handleSubmit = async (formData) => {
     await contactsApi.create(formData)
   }
   ```

2. **API Service**
   ```typescript
   // lib/api/contacts.ts
   export const contactsApi = {
     create: async (contact) => {
       const response = await apiClient.post('/contacts', contact)
       return response.data
     }
   }
   ```

3. **API Client**
   ```typescript
   // lib/api-client.ts
   async post(endpoint, body) {
     return fetch('http://localhost:8080/api/v1' + endpoint, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
         'Authorization': `Bearer ${token}`
       },
       body: JSON.stringify(body)
     })
   }
   ```

4. **GoLang Handler**
   ```go
   // internal/api/handlers/contacts.go
   func CreateContact(db *gorm.DB) gin.HandlerFunc {
     return func(c *gin.Context) {
       var contact models.Contact
       c.BindJSON(&contact)
       db.Create(&contact)
       c.JSON(200, contact)
     }
   }
   ```

5. **Database**
   ```sql
   INSERT INTO contacts (first_name, last_name, email, ...)
   VALUES ('John', 'Doe', 'john@example.com', ...);
   ```

## Benefits of This Architecture

### Development
- ✅ Frontend and backend can be developed separately
- ✅ Different programming languages for different strengths
- ✅ Clear API contracts
- ✅ Easy to test each layer independently

### Deployment
- ✅ Can deploy frontend and backend separately
- ✅ Scale each independently based on load
- ✅ Frontend can be on CDN (Vercel, Netlify)
- ✅ Backend can be on dedicated server (Railway, AWS)

### Performance
- ✅ Go backend is faster than Node.js
- ✅ Better database connection handling
- ✅ Efficient memory usage
- ✅ Built-in concurrency

### Maintenance
- ✅ Clear separation of concerns
- ✅ Easier to debug issues
- ✅ Can update frontend without touching backend
- ✅ Can update backend without touching frontend

## Migration Status

### ✅ Migrated to GoLang Backend
- Contacts (CRUD + Activities)
- Leads (CRUD)
- Orders (Library functions)
- Quotes (Library functions)

### 🔄 Still Using localStorage (To Be Migrated)
- Some pages still need to be updated to use the API services
- All API services are ready and available
- Just need to update the page components

## Summary

**The project uses a SEPARATE GoLang backend, NOT Next.js API routes.**

- Frontend: Next.js (React) on port 3000
- Backend: GoLang (Gin) on port 8080
- Database: PostgreSQL on port 5432
- Communication: REST API over HTTP
- Authentication: JWT tokens

This is a modern, scalable architecture suitable for enterprise applications.
