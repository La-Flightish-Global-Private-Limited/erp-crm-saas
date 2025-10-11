# PostgreSQL Database

## Database Schema

This folder contains PostgreSQL database migrations and seed data for the ERP-CRM SaaS application.

## Structure

```
database/Postgres/
├── migrations/          # Database migrations
│   ├── 001_create_users_table.up.sql
│   ├── 001_create_users_table.down.sql
│   ├── 002_create_contacts_table.up.sql
│   └── 002_create_contacts_table.down.sql
├── seeds/              # Seed data
│   └── seed_data.sql
└── schema.sql          # Complete schema
```

## Setup

### Local Development

1. Install PostgreSQL 15+

2. Create database:
```bash
createdb erp_crm_db
```

3. Run migrations:
```bash
psql -d erp_crm_db -f migrations/001_create_users_table.up.sql
psql -d erp_crm_db -f migrations/002_create_contacts_table.up.sql
```

4. (Optional) Load seed data:
```bash
psql -d erp_crm_db -f seeds/seed_data.sql
```

### Railway.app

Railway automatically provisions PostgreSQL and provides the `DATABASE_URL` environment variable.

1. Add PostgreSQL plugin in Railway dashboard
2. Copy the `DATABASE_URL` from Railway
3. Migrations run automatically on application startup via GORM AutoMigrate

## Tables

### users
- Multi-tenant user management
- JWT authentication
- Role-based access control

### contacts
- CRM contact management
- Multi-channel lead capture
- Contact lifecycle tracking

### leads
- Lead management
- Lead scoring
- Lead conversion tracking

### quotes
- Quote generation
- Quote versioning
- Quote approval workflows

### orders
- Order management
- Multi-channel orders
- Order fulfillment tracking

### products
- Product catalog
- Inventory management
- SKU tracking

### vendors
- Vendor management
- Vendor onboarding
- Vendor performance tracking

## Migration Commands

### Create new migration:
```bash
# Up migration
touch migrations/003_create_new_table.up.sql

# Down migration
touch migrations/003_create_new_table.down.sql
```

### Rollback migration:
```bash
psql -d erp_crm_db -f migrations/002_create_contacts_table.down.sql
```

## Connection String Format

```
postgresql://username:password@host:port/database?sslmode=disable
```

### Railway.app format:
```
postgresql://postgres:password@containers-us-west-123.railway.app:5432/railway
```

## Best Practices

1. Always create both `.up.sql` and `.down.sql` files
2. Use transactions for complex migrations
3. Add indexes for frequently queried columns
4. Use `IF NOT EXISTS` for idempotent migrations
5. Keep migrations small and focused
6. Test migrations on staging before production
