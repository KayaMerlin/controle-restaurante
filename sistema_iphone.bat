@echo off
chcp 65001 >nul
echo.
echo ================================================
echo   SISTEMA RESTAURANTE - ACESSO iPHONE/ANDROID
echo ================================================
echo.

REM Obter endereço IP local corretamente
echo Detectando endereço IP local...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /C:"IPv4" ^| findstr /V "127.0.0.1"') do (
    set "LOCAL_IP=%%a"
    goto :ip_found
)

:ip_found
REM Remover espaços do IP
set LOCAL_IP=%LOCAL_IP: =%

if "%LOCAL_IP%"=="" (
    echo ❌ ERRO: Não foi possível detectar o IP local
    echo Verifique sua conexão de rede
    pause
    exit /b 1
)

echo ✅ IP Local: %LOCAL_IP%
echo.

REM Verificar se Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js não está instalado!
    echo Baixe em: https://nodejs.org/
    pause
    exit /b 1
)

echo Iniciando serviços...
echo (Mantenha as janelas abertas)
echo.

REM Iniciar Backend (HTTP)
start "Backend-API" cmd /k "cd /d "%~dp0Controle_Back" && title BACKEND-API && color 0A && echo. && echo ========================================= && echo    BACKEND SERVER && echo ========================================= && echo. && echo Local: http://localhost:3001 && echo Rede:  http://%LOCAL_IP%:3001 && echo. && echo Endpoints: && echo   /health && echo   /api/auth/login && echo   /mesas && echo   /produtos && echo   /categorias && echo   /comandas && echo. && echo Usuario: admin && echo Senha: admin123 && echo. && echo ========================================= && echo. && node src/server.js"

timeout /t 2 /nobreak >nul

REM Iniciar Gerente (HTTP)
start "Painel-Gerente" cmd /k "cd /d "%~dp0Controle_Site" && title PAINEL-GERENTE && color 0B && echo. && echo ========================================= && echo    PAINEL GERENTE && echo ========================================= && echo. && echo Local: http://localhost:3000 && echo Rede:  http://%LOCAL_IP%:3000 && echo. && echo Usuario: admin && echo Senha: admin123 && echo. && echo ========================================= && echo. && npx serve -s build -l 3000"

timeout /t 2 /nobreak >nul

REM Iniciar Garçom (HTTP)
start "App-Garcom" cmd /k "cd /d "%~dp0Controle app\controle-app-garcom" && title APP-GARCOM && color 0E && echo. && echo ========================================= && echo    APP GARÇOM && echo ========================================= && echo. && echo Local: http://localhost:5173 && echo Rede:  http://%LOCAL_IP%:5173 && echo. && echo Usuario: admin && echo Senha: admin123 && echo. && echo ========================================= && echo. && npm run dev -- --host 0.0.0.0 --port 5173"

echo.
echo ================================================
echo   ✅ SISTEMA HTTP INICIADO!
echo ================================================
echo.
echo 📱 ACESSO PELO iPHONE/ANDROID:
echo.
echo [PAINEL GERENTE]
echo http://%LOCAL_IP%:3000
echo.
echo [APP GARÇOM] ⭐ USE ESTE NO iPHONE
echo http://%LOCAL_IP%:5173
echo.
echo [BACKEND API]
echo http://%LOCAL_IP%:3001/health
echo.
echo ================================================
echo   🔐 CREDENCIAIS DE LOGIN
echo ================================================
echo.
echo Usuario: admin
echo Senha: admin123
echo.
echo ================================================
echo   📱 INSTRUÇÕES PARA iPHONE:
echo ================================================
echo.
echo CHROME NO iPHONE:
echo 1. Conecte o iPhone na MESMA rede Wi-Fi
echo 2. Abra o Chrome no iPhone
echo 3. Digite: http://%LOCAL_IP%:5173
echo 4. Se aparecer aviso de segurança:
echo    - Toque em "Avançado" ou "Detalhes"
echo    - Toque em "Continuar mesmo assim"
echo 5. Faça login com: admin / admin123
echo.
echo SAFARI NO iPHONE:
echo 1. Vá em Ajustes ^> Safari ^> Avançado
echo 2. Ative "Recursos do desenvolvedor da Web"
echo 3. Abra Safari e acesse: http://%LOCAL_IP%:5173
echo 4. Toque em "Visitar site" se aparecer aviso
echo 5. Faça login com: admin / admin123
echo.
echo ================================================
echo   ⚠️  SOLUÇÃO DE PROBLEMAS
echo ================================================
echo.
echo SE NÃO CONECTAR NO iPHONE:
echo.
echo 1. Verifique se ambos estão na MESMA rede Wi-Fi
echo 2. Desative o firewall temporariamente:
echo    - Painel de Controle ^> Firewall
echo    - "Ativar ou desativar o Firewall"
echo 3. Tente novamente no iPhone
echo.
echo SE AINDA NÃO FUNCIONAR:
echo 1. No Windows, execute como Administrador:
echo    netsh advfirewall firewall add rule name="Node3001" dir=in action=allow protocol=TCP localport=3001
echo    netsh advfirewall firewall add rule name="Node5173" dir=in action=allow protocol=TCP localport=5173
echo 2. Reinicie o sistema
echo.
echo ================================================
echo.
echo Pressione qualquer tecla para FECHAR esta janela
echo (NÃO feche as outras janelas dos serviços!)
echo.
pause >nul