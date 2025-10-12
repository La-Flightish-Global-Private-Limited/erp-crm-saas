@echo off
echo Starting ERP-CRM Backend Server
echo ================================
echo.

cd backend\goLang

echo Checking Go installation...
go version
if errorlevel 1 (
    echo ERROR: Go is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo Starting backend server on port 8080...
echo Press Ctrl+C to stop
echo.

go run cmd\api\main.go

pause
