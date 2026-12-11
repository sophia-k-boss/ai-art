@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-images.ps1"
start "ai-art image watcher" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-images.ps1" -Watch
start "" "%~dp0index.html"
