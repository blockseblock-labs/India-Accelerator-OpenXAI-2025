@echo off
echo 🚀 Starting Essay Feedback Tool...
echo.

REM Check if Python dependencies are installed
python -c "import llama_cpp" 2>nul
if errorlevel 1 (
    echo Installing Python dependencies...
    pip install -r backend\requirements.txt
)

REM Check if .env exists and load it
if exist .env (
    echo Loading environment variables...
    for /f "tokens=1,2 delims==" %%a in (.env) do set %%a=%%b
)

REM Start backend in background
echo Starting backend server...
start "Essay Feedback Backend" cmd /k "cd backend && npm start"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo Starting frontend server...
cd frontend
npm run dev

pause
