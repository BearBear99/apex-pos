@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\desktop-shortcut.ps1"
echo.
echo Desktop now has Apex POS. Double-click that icon.
pause
