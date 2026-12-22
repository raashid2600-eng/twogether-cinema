@echo off
title TwoGether - Convert Movie for Browser
if "%~1"=="" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0convert_movie.ps1"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0convert_movie.ps1" -InputFile "%~1"
)
pause
