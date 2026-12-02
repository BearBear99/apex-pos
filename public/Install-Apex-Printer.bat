@echo off
set DIR=%USERPROFILE%\ApexPOS
mkdir "%DIR%" 2>nul
curl -L -o "%DIR%\drawer-bridge.ps1" https://apex-pos-six.vercel.app/drawer-bridge.ps1
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut('%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Apex Drawer.lnk'); $s.TargetPath='powershell.exe'; $s.Arguments='-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \"%DIR%\drawer-bridge.ps1\"'; $s.WindowStyle=7; $s.Save()"
start "" powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "%DIR%\drawer-bridge.ps1"
echo Done. You can close this window. The drawer will start with Windows.
pause
