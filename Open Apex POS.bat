@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo Node.js is not installed.
  echo Install the LTS version, then double-click this file again.
  echo.
  start https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist "node_modules\" (
  echo First open: installing. This can take a few minutes.
  call npm install
  if errorlevel 1 (
    echo Install failed. Check the internet connection and try again.
    pause
    exit /b 1
  )
)
echo Opening Apex POS in the browser...
start "" cmd /c "timeout /t 4 /nobreak >nul & start http://127.0.0.1:8080"
call npm run dev
