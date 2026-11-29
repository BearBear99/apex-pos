$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$desktop = [Environment]::GetFolderPath("Desktop")
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut((Join-Path $desktop "Apex POS.lnk"))
$shortcut.TargetPath = Join-Path $root "Open Apex POS.bat"
$shortcut.WorkingDirectory = $root
$shortcut.IconLocation = Join-Path $root "public\apex-pos.ico"
$shortcut.Description = "Apex POS"
$shortcut.Save()
Write-Host "Desktop shortcut created: $desktop\Apex POS.lnk"
