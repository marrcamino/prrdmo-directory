@echo off
setlocal

set PORT=5000
set PYTHON=portable-python\python.exe
set SCRIPT=api\main.py

REM Check if port is already in use
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%PORT% ^| findstr LISTENING') do (
    echo Port %PORT% is already in use.
    exit /b
)

REM Launch Flask server hidden/minimized
start "" /min cmd /c "%PYTHON% %SCRIPT%"

REM Small pause to let server start
timeout /t 1 > nul

REM Show a popup notification via PowerShell
powershell -Command "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('Flask server is running on port %PORT%','Server Started',[System.Windows.MessageBoxButton]::OK,[System.Windows.MessageBoxImage]::Information)"

endlocal
