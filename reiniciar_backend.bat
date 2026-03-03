@echo off
chcp 65001 >nul
echo.
echo ================================================
echo   REINICIANDO BACKEND
echo ================================================
echo.

REM Matar processos Node.js na porta 3001
echo Encerrando processo na porta 3001...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING') do (
    echo Matando processo PID: %%a
    taskkill /F /PID %%a >nul 2>&1
)

timeout /t 2 /nobreak >nul

REM Obter IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /C:"IPv4" ^| findstr /V "127.0.0.1"') do (
    set "LOCAL_IP=%%a"
    goto :ip_found
)

:ip_found
set LOCAL_IP=%LOCAL_IP: =%

echo IP Local: %LOCAL_IP%
echo.
echo Iniciando Backend atualizado...
echo.

cd /d "%~dp0Controle_Back"

echo =========================================
echo    BACKEND SERVER - ATUALIZADO
echo =========================================
echo.
echo Endpoints disponíveis:
echo.
echo [Health Check]
echo http://localhost:3001/health
echo http://%LOCAL_IP%:3001/health
echo.
echo [Login - POST]
echo http://localhost:3001/api/auth/login
echo http://%LOCAL_IP%:3001/api/auth/login
echo.
echo [Test Auth]
echo http://localhost:3001/api/auth/test
echo http://%LOCAL_IP%:3001/api/auth/test
echo.
echo Credenciais:
echo { "username": "admin", "password": "admin123" }
echo.
echo =========================================
echo.

node src/server.js

pause


