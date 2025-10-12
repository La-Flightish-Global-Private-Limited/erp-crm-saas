# PostgreSQL Setup Guide

## Step 1: Find PostgreSQL Password

During installation, you set a password for the `postgres` user. You need this password.

**If you forgot it:**
1. Open `C:\Program Files\PostgreSQL\18\data\pg_hba.conf`
2. Find line: `host all all 127.0.0.1/32 scram-sha-256`
3. Change to: `host all all 127.0.0.1/32 trust`
4. Restart PostgreSQL service
5. Reset password (see below)

## Step 2: Open Command Prompt as Administrator

Press `Win + X` → Select "Terminal (Admin)" or "Command Prompt (Admin)"

## Step 3: Connect to PostgreSQL

```bash
cd "C:\Program Files\PostgreSQL\18\bin"
psql -U postgres
```

Enter your password when prompted.

## Step 4: Run Setup Script

Inside psql, run:

```sql
-- Create database
CREATE DATABASE erp_crm;

-- Connect to database
\c erp_crm

-- Verify connection
SELECT current_database();
```

## Step 5: Update Backend .env

Edit `backend\goLang\.env` with your actual password:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/erp_crm?sslmode=disable
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

## Step 6: Test Connection

```bash
cd backend\goLang
go run cmd\api\main.go
```

## Quick Commands Reference

### Reset PostgreSQL Password (if needed)
```sql
ALTER USER postgres WITH PASSWORD 'newpassword';
```

### Check if database exists
```sql
\l
```

### List tables
```sql
\dt
```

### Exit psql
```
\q
```

## Restart PostgreSQL Service

If needed:
```bash
# Windows Services
services.msc
# Find "postgresql-x64-18" → Right-click → Restart
```

Or via command:
```bash
net stop postgresql-x64-18
net start postgresql-x64-18
```

## Troubleshooting

**"psql: command not found"**
- Add to PATH: `C:\Program Files\PostgreSQL\18\bin`

**"password authentication failed"**
- Check password in `.env` file
- Try resetting password (see above)

**"database does not exist"**
- Run: `CREATE DATABASE erp_crm;`

**Port already in use**
- Check if PostgreSQL is running: `netstat -ano | findstr :5432`
