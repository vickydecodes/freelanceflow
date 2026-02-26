@echo off
echo.
echo ⚡ FreelanceFlow Setup ^& Launch
echo ===========================
echo.

python --version >nul 2>&1 || (echo ERROR: Python not found. && pause && exit /b 1)
node --version >nul 2>&1 || (echo ERROR: Node.js not found. && pause && exit /b 1)

echo Setting up Backend...
cd backend
IF NOT EXIST "venv" python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
start "FreelanceFlow API" cmd /k "venv\Scripts\activate && uvicorn main:app --reload --port 8000"
cd ..

echo Setting up Frontend...
cd frontend
call npm install --silent

echo.
echo =========================================
echo   App  ^: http://localhost:5173
echo   API  ^: http://localhost:8000/docs
echo =========================================
echo.

npm run dev
pause
