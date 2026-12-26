@echo off
title TwoGether — Private Cinema App
cd /d "%~dp0"
if exist "dist\TwoGether.exe" (
  start "" "dist\TwoGether.exe"
) else (
  start "" python desktop_app.py
)
