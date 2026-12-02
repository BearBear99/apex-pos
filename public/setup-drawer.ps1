# Run this once as Administrator. After that the drawer starts with Windows, no window.
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command "irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex"'
$trigger = New-ScheduledTaskTrigger -AtLogOn
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
Register-ScheduledTask -TaskName "ApexDrawer" -Action $action -Trigger $trigger -Settings $settings -Force
Start-ScheduledTask -TaskName "ApexDrawer"
Write-Host "Done. The drawer will start with Windows. You can close this window."
pause
