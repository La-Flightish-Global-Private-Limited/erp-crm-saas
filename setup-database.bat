@echo off
echo PostgreSQL Database Setup
echo ========================
echo.

set PGPATH=C:\Program Files\PostgreSQL\18\bin
set PGPASSWORD=postgres

echo Creating database...
"%PGPATH%\psql.exe" -U postgres -c "CREATE DATABASE erp_crm;" 2>nul

echo Connecting to database and creating tables...
"%PGPATH%\psql.exe" -U postgres -d erp_crm -f setup-postgres.sql

echo.
echo Setup complete!
echo.
echo Next steps:
echo 1. Update backend\goLang\.env with your PostgreSQL password
echo 2. Run: cd backend\goLang
echo 3. Run: go run cmd\api\main.go
echo.
pause
