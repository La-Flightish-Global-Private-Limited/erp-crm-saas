# Backend Setup Guide

## Quick Fix for "Failed to fetch" Error

The "Failed to fetch" error occurs when the frontend cannot connect to the backend API. Here's how to fix it:

### Option 1: Start the Backend Server (Recommended)

1. **Install Go** (if not already installed):
   - Download from: https://golang.org/dl/
   - Follow installation instructions for Windows

2. **Start the Backend**:
   - Double-click `start-backend.bat` in the project root
   - Or run manually:
     ```bash
     cd backend/goLang
     go mod tidy
     go run cmd/api/main.go
     ```

3. **Verify Backend is Running**:
   - Open http://localhost:8080 in your browser
   - You should see the API running

### Option 2: Use Demo Mode (Temporary)

The application now includes fallback demo data when the backend is not available:

- Demo data will automatically load when backend is unreachable
- You'll see a warning banner indicating demo mode
- All CRUD operations will work with mock data

### Configuration

- **Backend URL**: `http://localhost:8080/api/v1`
- **Frontend URL**: `http://localhost:3000`
- **Demo Mode**: Enabled by default in `.env.local`

### Troubleshooting

1. **Port Conflicts**: 
   - Ensure port 8080 is not used by other applications
   - Check Windows Task Manager for processes using port 8080

2. **Go Installation Issues**:
   - Verify Go is in your PATH: `go version`
   - Restart your terminal after installing Go

3. **Database Connection**:
   - Backend uses PostgreSQL by default
   - Check database configuration in `backend/goLang/.env`

### Next Steps

1. Start the backend server using `start-backend.bat`
2. Refresh your browser
3. The "Failed to fetch" error should be resolved
4. Demo mode banner will disappear when backend is connected

For full production setup, refer to the main README.md file.