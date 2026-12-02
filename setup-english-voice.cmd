@echo off
setlocal
cd /d "%~dp0"
set "LAB_PYTHON=.venv\Scripts\python.exe"
if not exist "%LAB_PYTHON%" set "LAB_PYTHON=..\rekolt-alert\.venv\Scripts\python.exe"
if not exist "%LAB_PYTHON%" (
    echo Install the backend requirements in a project .venv first.
    exit /b 1
)

echo Installing the optional English voice dependency...
"%LAB_PYTHON%" -m pip install "kokoro-onnx==0.6.1" soundfile
if errorlevel 1 exit /b 1
set "VOICE_DIR=generated\english-voice"
if not exist "%VOICE_DIR%" mkdir "%VOICE_DIR%"
if not exist "%VOICE_DIR%" exit /b 1
set "MODEL_RELEASE=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1"
call :download kokoro-v1.0.onnx
if errorlevel 1 exit /b 1
call :download voices-v1.0.bin
if errorlevel 1 exit /b 1
"%LAB_PYTHON%" -B -c "from backend.app.services.english_tts import EnglishTTSService; audio = EnglishTTSService().synthesize_wav('Check the leaves.'); assert audio[:4] == b'RIFF'"
if errorlevel 1 exit /b 1
echo English voice installed. Restart Dokter Plant to test it.
exit /b 0

:download
if exist "%VOICE_DIR%\%~1" exit /b 0
echo Downloading %~1...
curl.exe --fail --location --retry 2 --output "%VOICE_DIR%\%~1.part" "%MODEL_RELEASE%/%~1"
if errorlevel 1 exit /b 1
move /y "%VOICE_DIR%\%~1.part" "%VOICE_DIR%\%~1" >nul
exit /b %errorlevel%
