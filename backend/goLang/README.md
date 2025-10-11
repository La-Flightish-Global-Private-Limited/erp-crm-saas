# ERP-CRM SaaS Backend (GoLang)

## Tech Stack
- **Language**: Go 1.21+
- **Framework**: Gin
- **Database**: PostgreSQL 15+
- **ORM**: GORM
- **Authentication**: JWT
- **Deployment**: Railway.app

## Setup

### Prerequisites
- Go 1.21 or higher
- PostgreSQL 15+
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/erp-crm-saas.git
cd erp-crm-saas/backend/goLang
```

2. Install dependencies:
```bash
go mod download
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```
DATABASE_URL=postgresql://user:password@localhost:5432/erp_crm_db?sslmode=disable
JWT_SECRET=your-secret-key
PORT=8080
```

5. Run the application:
```bash
go run cmd/api/main.go
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration

### Contacts (Protected)
- `GET /api/v1/contacts` - Get all contacts
- `POST /api/v1/contacts` - Create contact
- `GET /api/v1/contacts/:id` - Get contact by ID
- `PUT /api/v1/contacts/:id` - Update contact
- `DELETE /api/v1/contacts/:id` - Delete contact

### Leads (Protected)
- `GET /api/v1/leads` - Get all leads
- `POST /api/v1/leads` - Create lead
- `GET /api/v1/leads/:id` - Get lead by ID
- `PUT /api/v1/leads/:id` - Update lead
- `DELETE /api/v1/leads/:id` - Delete lead

## Deployment to Railway.app

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login to Railway:
```bash
railway login
```

3. Initialize project:
```bash
railway init
```

4. Add PostgreSQL:
```bash
railway add
# Select PostgreSQL
```

5. Deploy:
```bash
railway up
```

6. Set environment variables in Railway dashboard:
- `JWT_SECRET`
- `FRONTEND_URL`
- `ALLOWED_ORIGINS`

## Project Structure
```
backend/goLang/
├── cmd/
│   └── api/
│       └── main.go          # Application entry point
├── internal/
│   ├── api/
│   │   ├── handlers/        # HTTP handlers
│   │   ├── middleware/      # Middleware functions
│   │   └── routes/          # Route definitions
│   ├── models/              # Database models
│   ├── services/            # Business logic
│   ├── repository/          # Data access layer
│   └── config/              # Configuration
├── pkg/
│   ├── auth/                # Authentication utilities
│   ├── utils/               # Helper functions
│   └── validator/           # Validation logic
├── go.mod
├── go.sum
└── README.md
```

## Development

### Run tests:
```bash
go test ./...
```

### Build:
```bash
go build -o bin/api cmd/api/main.go
```

### Run binary:
```bash
./bin/api
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | - |
| JWT_SECRET | Secret key for JWT tokens | - |
| PORT | Server port | 8080 |
| ENVIRONMENT | Environment (development/production) | development |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |
| ALLOWED_ORIGINS | Comma-separated allowed origins | http://localhost:3000 |
