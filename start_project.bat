@echo off
setlocal
cd /d "%~dp0"

if not exist "venv\Scripts\python.exe" (
  echo [Setup] Creating Python virtual environment...
  python -m venv venv
)

echo [Setup] Installing backend dependencies...
venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 (
  echo [Error] Backend dependency installation failed.
  exit /b 1
)

echo [Setup] Seeding demo database safely...
venv\Scripts\python.exe scripts\seed_database.py
if errorlevel 1 (
  echo [Error] Database setup failed.
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [Error] npm is not available on PATH.
  exit /b 1
)

echo [Setup] Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
  echo [Error] Frontend dependency installation failed.
  exit /b 1
)
cd ..

echo [Startup] Launching FastAPI on http://127.0.0.1:8000
start "CareerCampusAI Backend" cmd /k "cd /d ""%~dp0"" && set PYTHONPATH=%~dp0backend && venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo [Startup] Launching React UI on http://127.0.0.1:5173
start "CareerCampusAI Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev -- --host 127.0.0.1"

echo CareerCampusAI startup commands have been launched.
pause
