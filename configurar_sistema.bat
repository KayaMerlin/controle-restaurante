@echo off
echo ====================================
echo   CONFIGURADOR DO SISTEMA RESTAURANTE
echo ====================================
echo.

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao esta instalado!
    echo.
    echo Para instalar Node.js:
    echo 1. Va para: https://nodejs.org/
    echo 2. Baixe a versao LTS (recomendada)
    echo 3. Instale e execute este script novamente
    echo.
    echo Pressione qualquer tecla para abrir o site...
    pause >nul
    start https://nodejs.org/
    exit /b 1
) else (
    echo ✓ Node.js encontrado
    node --version
)

echo.
echo [2/4] Verificando PostgreSQL...
set PG_PATH="C:\Program Files\PostgreSQL\16\bin"
if exist %PG_PATH% (
    echo ✓ PostgreSQL encontrado
) else (
    echo AVISO: PostgreSQL nao encontrado no caminho padrao.
    echo.
    echo Para instalar PostgreSQL:
    echo 1. Va para: https://www.postgresql.org/download/windows/
    echo 2. Baixe a versao mais recente
    echo 3. Instale com as configuracoes padrao
    echo.
    echo Pressione qualquer tecla para continuar...
    pause >nul
)

echo.
echo [3/4] Instalando dependencias do backend...
cd Controle_Back
if exist package.json (
    echo Instalando dependencias...
    npm install
    if %errorlevel% neq 0 (
        echo ERRO: Falha ao instalar dependencias do backend
        pause
        exit /b 1
    )
) else (
    echo AVISO: package.json do backend nao encontrado
)

echo.
echo [4/4] Instalando dependencias do frontend...
cd ..\Controle_Site
if exist package.json (
    echo Instalando dependencias do painel gerente...
    npm install
    if %errorlevel% neq 0 (
        echo ERRO: Falha ao instalar dependencias do frontend
        pause
        exit /b 1
    )

    echo Construindo aplicacao...
    npm run build
    if %errorlevel% neq 0 (
        echo ERRO: Falha ao construir o frontend
        pause
        exit /b 1
    )
) else (
    echo AVISO: package.json do frontend nao encontrado
)

cd ..\Controle app\controle-app-garcom
if exist package.json (
    echo Instalando dependencias do app garcom...
    npm install
    if %errorlevel% neq 0 (
        echo ERRO: Falha ao instalar dependencias do app garcom
        pause
        exit /b 1
    )
) else (
    echo AVISO: package.json do app garcom nao encontrado
)

cd ..\..

echo.
echo ====================================
echo   CONFIGURACAO CONCLUIDA!
echo ====================================
echo.
echo Proximos passos:
echo 1. Configure o banco de dados PostgreSQL
echo 2. Execute "Iniciar_Sistema_Windows.bat"
echo 3. Acesse o sistema no navegador
echo.
echo Pressione qualquer tecla para continuar...
pause >nul


