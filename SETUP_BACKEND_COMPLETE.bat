@echo off
echo ========================================
echo Backend Environment Setup
echo ========================================
echo.

echo Step 1: Restarting PostgreSQL Service...
net stop postgresql-x64-18
net start postgresql-x64-18
echo.

echo Step 2: Waiting for PostgreSQL to start...
timeout /t 3 /nobreak >nul
echo.

echo Step 3: Creating database...
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS erp_crm;"
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -c "CREATE DATABASE erp_crm;"
echo.

echo Step 4: Verifying database...
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -c "\l" | findstr erp_crm
echo.

echo Step 5: Starting Backend Server...
cd backend\goLang
echo Backend starting on http://localhost:8080
echo Press Ctrl+C to stop
echo.
go run cmd\api\main.go

pause
