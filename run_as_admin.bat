@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run_as_admin.ps1"
