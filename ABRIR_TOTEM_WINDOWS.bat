@echo off
cd /d "%~dp0"
start "" chrome.exe --kiosk "%~dp0index.html"
if errorlevel 1 start "" msedge.exe --kiosk "%~dp0index.html"
