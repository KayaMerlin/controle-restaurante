@echo off
echo ====================================
echo   SISTEMA RESTAURANTE COM HTTPS
echo ====================================
echo.

echo Verificando se o sistema esta pronto...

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
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address" ^| findstr /v /C:"127.0.0.1"') do (
    set LOCAL_IP=%%a
    goto :found_ip
)

:found_ip
set LOCAL_IP=%LOCAL_IP:~1%

echo Endereco IP local detectado: %LOCAL_IP%
echo.

echo ====================================
echo   INICIANDO SISTEMA COM HTTPS...
echo ====================================
echo.

echo Iniciando servicos...
echo (Mantenha as janelas abertas)
echo.

REM Verificar se certificados existem
if exist "certificados\key.pem" if exist "certificados\cert.pem" (
    echo ✅ Certificados HTTPS encontrados
) else (
    echo ⚠️  Certificados HTTPS nao encontrados
    echo Execute: gerar_certificado.bat primeiro
    echo Usando HTTP por enquanto...
)

REM Iniciar Backend
start "Backend-Server" cmd /k "cd /d %~dp0Controle_Back && title BACKEND-SERVER && echo. && echo === BACKEND SERVER === && echo Local: http://localhost:3001 && echo Rede:  http://%LOCAL_IP%:3001 && echo HTTPS: https://%LOCAL_IP%:3001 && echo. && node src/server.js"

timeout /t 2 /nobreak >nul

REM Iniciar Gerente (com HTTPS se certificados existirem)
if exist "certificados\key.pem" if exist "certificados\cert.pem" (
    start "Painel-Gerente" cmd /k "cd /d %~dp0Controle_Site && title PAINEL-GERENTE && echo. && echo === PAINEL GERENTE === && echo Local: https://localhost:3000 && echo Rede:  https://%LOCAL_IP%:3000 && echo HTTP:  http://%LOCAL_IP%:3000 && echo. && npx serve -s build -l 3000 --ssl-cert ..\certificados\cert.pem --ssl-key ..\certificados\key.pem"
) else (
    start "Painel-Gerente" cmd /k "cd /d %~dp0Controle_Site && title PAINEL-GERENTE && echo. && echo === PAINEL GERENTE === && echo Local: http://localhost:3000 && echo Rede:  http://%LOCAL_IP%:3000 && echo HTTPS: Instalar certificado primeiro && echo. && npx serve -s build -l 3000"
)

timeout /t 1 /nobreak >nul

REM Iniciar Garcom (Vite ja configurado com HTTPS)
start "App-Garcom" cmd /k "cd /d %~dp0Controle app\controle-app-garcom && title APP-GARCOM && echo. && echo === APP GARCOM === && echo Local: https://localhost:5173 && echo Rede:  https://%LOCAL_IP%:5173 && echo HTTP:  http://%LOCAL_IP%:5173 && echo. && npm run dev"

echo.
echo =================================================
echo   SISTEMA COM HTTPS INICIADO!
echo =================================================
echo.
echo URLs de acesso:
echo.
echo [PAINEL GERENTE]
if exist "certificados\key.pem" if exist "certificados\cert.pem" (
    echo HTTPS: https://%LOCAL_IP%:3000 (RECOMENDADO)
) else (
    echo HTTP:  http://%LOCAL_IP%:3000
)
echo HTTP:  http://%LOCAL_IP%:3000
echo.
echo [APP GARCOM - VITE]
echo HTTPS: https://%LOCAL_IP%:5173 (RECOMENDADO)
echo HTTP:  http://%LOCAL_IP%:5173
echo.
echo [API BACKEND]
echo HTTP:  http://%LOCAL_IP%:3001/health
echo.
echo Usuario: admin
echo Senha: admin123
echo.
echo =================================================
echo IMPORTANTE PARA iPHONE:
echo =================================================
echo.
if exist "certificados\key.pem" if exist "certificados\cert.pem" (
    echo ✅ HTTPS configurado!
    echo No iPhone: Aceite o certificado quando perguntado.
    echo.
) else (
    echo ⚠️  HTTPS nao configurado.
    echo Execute: gerar_certificado.bat primeiro
    echo Ou siga instrucoes abaixo para HTTP.
    echo.
)

echo PARA USAR HTTP NO iPHONE:
echo 1. Abra Ajustes ^> Safari ^> Avancado
echo 2. Ative "Recursos do desenvolvedor da Web"
echo 3. No Safari, acesse as URLs HTTP
echo 4. Toque em "Detalhes" quando aparecer aviso
echo 5. Toque em "Visitar site" (mesmo com risco)
echo.
echo =================================================
echo   iPhone: Use https://%LOCAL_IP%:5173
echo =================================================
echo.
pause

