@echo off
echo ====================================
echo   SISTEMA RESTAURANTE - VERSAO HTTP
echo ====================================
echo.
echo Esta versao usa HTTP (mais simples para testar).
echo Para HTTPS, execute setup_https.bat primeiro.
echo.

echo Verificando sistema...

REM Verificacao rapida
if not exist "Controle_Back\node_modules" (
    echo ❌ Backend nao tem dependencias
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

if not exist "Controle_Site\build" (
    echo ❌ Frontend gerente nao tem build
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

if not exist "Controle app\controle-app-garcom\node_modules" (
    echo ❌ App garcom nao tem dependencias
    echo Execute: configurar_sistema.bat
    pause
    exit /b 1
)

echo ✅ Sistema pronto!
echo.

REM Obter endereco IP local
for /f "tokens=14" %%a in ('ipconfig ^| findstr /C:"IPv4"') do (
    set LOCAL_IP=%%a
)

REM Limpar espacos
set LOCAL_IP=%LOCAL_IP: =%

echo Endereco IP local detectado: %LOCAL_IP%
echo.

echo ====================================
echo   INICIANDO SISTEMA HTTP...
echo ====================================
echo.

echo Iniciando servicos...
echo (Mantenha as janelas abertas)
echo.

REM Iniciar Backend
start "Backend-Server" cmd /k "cd /d %~dp0Controle_Back && title BACKEND-SERVER && echo. && echo === BACKEND SERVER === && echo Local: http://localhost:3001 && echo Rede:  http://%LOCAL_IP%:3001 && echo. && node src/server.js"

timeout /t 2 /nobreak >nul

REM Iniciar Gerente (HTTP)
start "Painel-Gerente" cmd /k "cd /d %~dp0Controle_Site && title PAINEL-GERENTE && echo. && echo === PAINEL GERENTE === && echo Local: http://localhost:3000 && echo Rede:  http://%LOCAL_IP%:3000 && echo. && npx serve -s build -l 3000"

timeout /t 1 /nobreak >nul

REM Iniciar Garcom (HTTP)
start "App-Garcom" cmd /k "cd /d %~dp0Controle app\controle-app-garcom && title APP-GARCOM && echo. && echo === APP GARCOM === && echo Local: http://localhost:5173 && echo Rede:  http://%LOCAL_IP%:5173 && echo. && npm run dev -- --host 0.0.0.0 --port 5173"

echo.
echo =================================================
echo   SISTEMA HTTP INICIADO!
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
echo IMPORTANTE PARA iPHONE:
echo =================================================
echo.
echo Para usar no iPhone com HTTP:
echo 1. Safari → Ajustes → Avancado
echo 2. Ative "Recursos do desenvolvedor da Web"
echo 3. Acesse as URLs HTTP acima
echo 4. Toque em "Detalhes" quando aparecer aviso
echo 5. Toque em "Visitar site" (mesmo com risco)
echo.
echo Para HTTPS seguro: execute setup_https.bat primeiro
echo.
echo =================================================
echo   FUNCIONANDO!
echo =================================================
echo.
pause
