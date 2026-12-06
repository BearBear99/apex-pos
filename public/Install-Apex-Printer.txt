@echo off
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut('%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Apex Drawer.lnk'); $s.TargetPath='powershell.exe'; $s.Arguments='-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command \"irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex\"'; $s.WindowStyle=7; $s.Save()"
start "" powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command "irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex"
echo Done. Close this window. It will always use the latest version.
pause

