@echo off
echo ====================================
echo   SISTEMA RESTAURANTE
echo ====================================
echo.

echo Verificando se o sistema esta pronto...

REM Verificacao rapida
if not exist "Controle_Back\node_modules" (
    echo ❌ Backend nao configurado
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

if not exist "Controle_Site\build" (
    echo ❌ Frontend gerente nao construido
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

if not exist "Controle app\controle-app-garcom\node_modules" (
    echo ❌ App garcom nao configurado
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

echo ✅ Sistema pronto!
echo.

echo ====================================
echo   INICIANDO SISTEMA...
echo ====================================
echo.

REM Obter endereco IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address" ^| findstr /v /C:"127.0.0.1"') do (
    set LOCAL_IP=%%a
    goto :found_ip
)

:found_ip
set LOCAL_IP=%LOCAL_IP:~1%

echo Endereco IP local detectado: %LOCAL_IP%
echo.

echo Iniciando servicos...
echo (Mantenha as janelas abertas)
echo.

REM Iniciar Backend
start "Backend-Server" cmd /k "cd /d %~dp0Controle_Back && title BACKEND-SERVER && echo. && echo === BACKEND SERVER === && echo Local: http://localhost:3001 && echo Rede:  http://%LOCAL_IP%:3001 && echo. && node src/server.js"

timeout /t 2 /nobreak >nul

REM Iniciar Gerente
start "Painel-Gerente" cmd /k "cd /d %~dp0Controle_Site && title PAINEL-GERENTE && echo. && echo === PAINEL GERENTE === && echo Local: http://localhost:3000 && echo Rede:  http://%LOCAL_IP%:3000 && echo. && npx serve -s build -l 3000"

timeout /t 1 /nobreak >nul

REM Iniciar Garcom
start "App-Garcom" cmd /k "cd /d %~dp0Controle app\controle-app-garcom && title APP-GARCOM && echo. && echo === APP GARCOM === && echo Local: http://localhost:5173 && echo Rede:  http://%LOCAL_IP%:5173 && echo. && npm run dev"

echo.
echo =================================================
echo   SISTEMA INICIADO COM SUCESSO!
echo =================================================
echo.
echo URLs de acesso:
echo.
echo [PAINEL GERENTE]
echo Local: http://localhost:3000
echo Rede:  http://%LOCAL_IP%:3000
echo.
echo [APP GARCOM]
echo Local: http://localhost:5173
echo Rede:  http://%LOCAL_IP%:5173
echo.
echo [API BACKEND]
echo Local: http://localhost:3001/health
echo Rede:  http://%LOCAL_IP%:3001/health
echo.
echo Usuario: admin
echo Senha: admin123
echo.
echo =================================================
echo IMPORTANTE:
echo - Mantenha as 3 janelas abertas
echo - Use enderecos de REDE para acessar de outros dispositivos
echo - Endereco IP atual: %LOCAL_IP%
echo =================================================
echo.
pause

