@echo off
title FuelTrack Beginner - PostgreSQL
cd /d "%~dp0"

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env"
  echo Edit backend\.env and add your PostgreSQL password.
  pause
  exit /b
)

if not exist "backend\.venv\Scripts\python.exe" (
  py -m venv "backend\.venv"
  "backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt"
)

cd frontend
if not exist "node_modules" call npm.cmd install
call npm.cmd run build
if errorlevel 1 pause & exit /b 1

cd ..\backend
echo Open http://127.0.0.1:8020/
".venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8020
pause

