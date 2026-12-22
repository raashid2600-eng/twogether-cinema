@echo off
title TwoGether Cinema App
cd /d "%~dp0"
start /B python server.py
timeout /t 2 /nobreak >nul
where msedge >nul 2>&1
if %ERRORLEVEL%==0 (
  start "" msedge --app=http://127.0.0.1:8000
) else (
  start "" http://127.0.0.1:8000
)
