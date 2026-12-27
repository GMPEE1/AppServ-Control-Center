@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed.
  echo Install Node.js 20.19+ or 22.12+ from https://nodejs.org/
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found.
  pause
  exit /b 1
)

echo [1/3] Installing project dependencies...
call npm install
if errorlevel 1 goto failed

echo [2/3] Building React frontend and Windows installer...
call npm run dist
if errorlevel 1 goto failed

echo [3/3] Build completed.
echo Installer output is in the release folder.
explorer "%CD%\release"
pause
exit /b 0

:failed
echo.
echo [ERROR] Build failed. Read the error message above and check README.md.
pause
exit /b 1
