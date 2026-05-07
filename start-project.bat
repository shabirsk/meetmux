@echo off
echo Starting MeetMux Project...
echo.

start "Backend Server" cmd /k "cd /d C:\Users\SHABIR\OneDrive\Desktop\meetmux-project\server && npm start"
timeout /t 3
start "Frontend Server" cmd /d "cd /d C:\Users\SHABIR\OneDrive\Desktop\meetmux-project\server\client && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
pause
