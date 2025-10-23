@echo off
setlocal enabledelayedexpansion
title Portable Python Environment Setup

REM ============================================================
REM  Portable Python Environment Installer
REM  - Downloads and configures Python embeddable 3.13.5
REM  - Installs pip and requirements.txt packages
REM ============================================================

set PYTHON_VERSION=3.13.5
set PYTHON_ZIP=python-%PYTHON_VERSION%-embed-amd64.zip
set PYTHON_URL=https://www.python.org/ftp/python/%PYTHON_VERSION%/%PYTHON_ZIP%
set TARGET_DIR=portable-python
set PIP_URL=https://bootstrap.pypa.io/get-pip.py

REM === COLORS ===
for /f "tokens=2 delims==" %%a in ('"prompt $H & for %%b in (1) do rem"') do set "BS=%%a"
set "COL_RESET="
set "COL_GREEN="
set "COL_YELLOW="
set "COL_RED="

if exist "%WINDIR%\System32\color.com" (
    set "COL_GREEN=[92m"
    set "COL_YELLOW=[93m"
    set "COL_RED=[91m"
    set "COL_RESET=[0m"
)

echo.
echo %COL_YELLOW%=== Checking Internet Connection... ===%COL_RESET%
ping -n 1 python.org >nul 2>&1
if errorlevel 1 (
    echo %COL_RED%[ERROR] No internet connection detected. Please check your connection.%COL_RESET%
    pause
    exit /b
)

REM === 1. Download Python ZIP with progress ===
echo.
echo %COL_YELLOW%Downloading Python %PYTHON_VERSION%...%COL_RESET%

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "Invoke-WebRequest -Uri '%PYTHON_URL%' -OutFile '%PYTHON_ZIP%' -UseBasicParsing"


if not exist "%PYTHON_ZIP%" (
    echo %COL_RED%[ERROR] Failed to download Python ZIP.%COL_RESET%
    pause
    exit /b
)

REM === 2. Extract Python ===
echo.
echo %COL_YELLOW%Extracting Python to %TARGET_DIR%...%COL_RESET%
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$zip = Resolve-Path '%PYTHON_ZIP%'; $dest = Resolve-Path .; Expand-Archive -Force $zip ($dest.Path + '\%TARGET_DIR%')"

if %errorlevel% neq 0 (
    echo %COL_RED%[ERROR] Extraction failed.%COL_RESET%
    pause
    exit /b
)

REM === 3. Setup folder structure ===
echo.
echo %COL_YELLOW%Setting up folder structure...%COL_RESET%
mkdir "%TARGET_DIR%\Lib" >nul 2>&1
mkdir "%TARGET_DIR%\Lib\site-packages" >nul 2>&1
mkdir "%TARGET_DIR%\Scripts" >nul 2>&1

REM Update python313._pth
(
    echo python313.zip
    echo .
    echo Lib
    echo Lib\site-packages
    echo.
    echo import site
) > "%TARGET_DIR%\python313._pth"

REM === 4. Install pip manually (since ensurepip is missing) ===
echo.
echo %COL_YELLOW%Downloading and installing pip...%COL_RESET%

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "Invoke-WebRequest -Uri '%PIP_URL%' -OutFile 'get-pip.py' -UseBasicParsing"


if exist "get-pip.py" (
    "%TARGET_DIR%\python.exe" get-pip.py
    del get-pip.py
) else (
    echo %COL_RED%[ERROR] Failed to download get-pip.py.%COL_RESET%
    pause
    exit /b
)


REM === 5. Install requirements ===
echo.
if exist "requirements.txt" (
    echo %COL_YELLOW%Installing required Python packages...%COL_RESET%
    "%TARGET_DIR%\python.exe" -m pip install -r requirements.txt
) else (
    echo %COL_YELLOW%No requirements.txt found, skipping package installation.%COL_RESET%
)

REM === 6. Cleanup ===
echo.
echo %COL_YELLOW%Cleaning up temporary files...%COL_RESET%
del "%PYTHON_ZIP%" >nul 2>&1

echo.
echo %COL_GREEN%=== Setup completed successfully! ===%COL_RESET%
pause
exit /b
