@echo off
set PORT=5000
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%PORT% ^| findstr LISTENING') do (
    taskkill /PID %%a /F >nul 2>&1
)
powershell -Command "& {$app = New-Object -ComObject WScript.Shell; $app.Popup('All servers on port %PORT% have been stopped.', 3, 'Server Stopped', 64)}"
