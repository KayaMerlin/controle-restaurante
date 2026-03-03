@echo off
echo ====================================
echo   SISTEMA DE RESTAURANTE - INICIALIZACAO
echo ====================================
echo.

echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao esta instalado!
    echo.
    echo Execute primeiro: instalar_nodejs.bat
    echo.
    pause
    exit /b 1
)
echo ✓ Node.js encontrado
echo.

echo Verificando PostgreSQL...
set PG_PATH="C:\Program Files\PostgreSQL\16\bin"
if not exist %PG_PATH% (
    echo AVISO: PostgreSQL nao encontrado no caminho padrao.
    echo O sistema pode funcionar sem ele, mas o banco nao ira conectar.
    echo.
)
echo.

echo Iniciando servicos...
echo.

echo [1/3] Iniciando Backend API (porta 3001)...
cd "C:\Users\ariane rabelo\Documents\controle\Controle_Back"

REM Instalar dependencias se necessario
if not exist node_modules (
    echo Instalando dependencias do backend...
    npm install express cors pg socket.io dotenv bcryptjs jsonwebtoken
)

start "Backend API" cmd /c "cd /d C:\Users\ariane rabelo\Documents\controle\Controle_Back && node src/server.js"
echo ✓ Backend iniciado
echo.

echo [2/3] Iniciando Painel do Gerente (porta 3000)...
cd "C:\Users\ariane rabelo\Documents\controle\Controle_Site"

if not exist build (
    if exist package.json (
        echo Construindo frontend gerente...
        npm install
        npm run build
    )
)

if exist build (
    start "Painel Gerente" cmd /c "cd /d C:\Users\ariane rabelo\Documents\controle\Controle_Site && npx serve -s build -l 3000"
    echo ✓ Painel Gerente iniciado
) else (
    echo AVISO: Build do frontend gerente nao encontrado
)
echo.

echo [3/3] Iniciando App do Garcom (porta 5173)...
cd "C:\Users\ariane rabelo\Documents\controle\Controle app\controle-app-garcom"

if exist package.json (
    start "App Garcom" cmd /c "cd /d C:\Users\ariane rabelo\Documents\controle\Controle app\controle-app-garcom && npm run dev"
    echo ✓ App Garcom iniciado
) else (
    echo AVISO: App garcom nao encontrado
)
echo.

echo.
echo ====================================
echo   SISTEMA INICIADO!
echo ====================================
echo.
echo Aguarde alguns segundos para os servicos ficarem prontos...
echo.
echo URLs de acesso:
echo - Painel Gerente: http://localhost:3000
echo - App Garcom:     http://localhost:5173
echo - API Backend:    http://localhost:3001
echo.
echo Usuario padrao: admin
echo Senha padrao: admin123
echo.
echo Dica: Se as paginas nao carregarem, aguarde mais alguns segundos.
echo.
echo Pressione qualquer tecla para fechar esta janela...
pause >nul