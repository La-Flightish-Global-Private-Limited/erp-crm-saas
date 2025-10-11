# Install Go on Windows

## Step 1: Download Go

Visit: https://go.dev/dl/

Download: **go1.22.x.windows-amd64.msi** (latest stable version)

## Step 2: Install

1. Run the downloaded `.msi` file
2. Follow the installation wizard
3. Default installation path: `C:\Program Files\Go`
4. Installer automatically adds Go to PATH

## Step 3: Verify Installation

Open **NEW** Command Prompt or PowerShell and run:

```bash
go version
```

Expected output: `go version go1.22.x windows/amd64`

## Step 4: Initialize Backend

```bash
cd backend\goLang
go mod download
```

## Step 5: Set Up Database

Install PostgreSQL:
- Download: https://www.postgresql.org/download/windows/
- Or use Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres`

Create database:
```sql
CREATE DATABASE erp_crm;
```

## Step 6: Configure Environment

Create `backend\goLang\.env`:
```
PORT=8080
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/erp_crm?sslmode=disable
JWT_SECRET=your-secret-key-change-this-in-production
```

## Step 7: Run Migrations

```bash
cd backend\goLang
# Connect to PostgreSQL and run migrations from database\Postgres\migrations\
```

## Step 8: Start Backend

```bash
cd backend\goLang
go run cmd\api\main.go
```

Backend will run on: http://localhost:8080

## Troubleshooting

**"go: command not found"**
- Close and reopen terminal after installation
- Check PATH: `echo %PATH%` should include `C:\Program Files\Go\bin`

**Port already in use**
- Change PORT in `.env` file

**Database connection failed**
- Verify PostgreSQL is running
- Check DATABASE_URL credentials
