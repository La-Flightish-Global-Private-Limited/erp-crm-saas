@echo off
echo Starting ERP-CRM Backend Server
echo ================================
echo.

cd backend\goLang

echo Checking Go installation...
go version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Go is not installed or not in PATH
    echo Please install Go from https://golang.org/dl/
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
go mod tidy

echo.
echo Starting backend server on port 8080...
echo Backend will be available at: http://localhost:8080
echo Press Ctrl+C to stop
echo.

set PORT=8080
go run cmd\api\main.go

pause