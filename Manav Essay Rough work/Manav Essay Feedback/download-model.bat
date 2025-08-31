@echo off
echo 🤖 Essay Feedback Tool - Model Download Helper
echo ==============================================
echo.
echo This script will help you download a Llama-compatible model for local use.
echo You have several options:
echo.
echo 1. Download a small model (recommended for testing):
echo    - Llama-2-7B-Chat-GGML (4GB)
echo    - Phi-2-GGML (1.4GB)
echo.
echo 2. Download a medium model:
echo    - Llama-2-13B-Chat-GGML (8GB)
echo.
echo 3. Use your own model file
echo.

set /p choice="Choose option (1-3): "

if "%choice%"=="1" (
    echo Downloading Llama-2-7B-Chat-GGML (Q4_0)...
    if not exist models mkdir models
    powershell -Command "Invoke-WebRequest -Uri 'https://huggingface.co/TheBloke/Llama-2-7B-Chat-GGML/resolve/main/llama-2-7b-chat.ggmlv3.q4_0.bin' -OutFile 'models\llama-2-7b-chat.ggmlv3.q4_0.bin'"
    echo set MODEL_PATH=%cd%\models\llama-2-7b-chat.ggmlv3.q4_0.bin >> .env
    echo ✅ Model downloaded and configured!
) else if "%choice%"=="2" (
    echo Downloading Llama-2-13B-Chat-GGML (Q4_0)...
    if not exist models mkdir models
    powershell -Command "Invoke-WebRequest -Uri 'https://huggingface.co/TheBloke/Llama-2-13B-Chat-GGML/resolve/main/llama-2-13b-chat.ggmlv3.q4_0.bin' -OutFile 'models\llama-2-13b-chat.ggmlv3.q4_0.bin'"
    echo set MODEL_PATH=%cd%\models\llama-2-13b-chat.ggmlv3.q4_0.bin >> .env
    echo ✅ Model downloaded and configured!
) else if "%choice%"=="3" (
    echo Please place your model file in the models\ directory and set MODEL_PATH in .env
    echo Example: set MODEL_PATH=%cd%\models\your-model.bin
) else (
    echo Invalid choice
    exit /b 1
)

pause
