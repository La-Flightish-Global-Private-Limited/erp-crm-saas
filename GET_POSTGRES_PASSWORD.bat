@echo off
echo Please enter your PostgreSQL password and press Enter:
set /p PGPASS=Password: 

echo.
echo Updating .env file...
cd backend\goLang
(
echo DATABASE_URL=host=127.0.0.1 port=5432 user=postgres password=%PGPASS% dbname=erp_crm sslmode=disable
echo JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
echo PORT=8080
echo ENVIRONMENT=development
echo FRONTEND_URL=http://localhost:3000
echo ALLOWED_ORIGINS=http://localhost:3000
) > .env

echo.
echo Configuration updated! Starting backend...
echo.
go run cmd\api\main.go

pause
