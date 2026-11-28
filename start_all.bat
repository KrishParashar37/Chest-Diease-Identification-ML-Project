@echo off
echo ========================================================
echo        Starting ChestAI Clinical Platform (150 Features)
echo ========================================================

start "ChestAI FastAPI Backend" cmd /k "cd /d e:\Chest Diease Identification ML Project\backend && C:\Users\ASUS\AppData\Local\Programs\Python\Python312-arm64\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

start "ChestAI React Frontend" cmd /k "cd /d e:\Chest Diease Identification ML Project\chestai-frontend && pnpm run dev --host 0.0.0.0 --port 3000"

echo Servers running!
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:8000/docs
pause
