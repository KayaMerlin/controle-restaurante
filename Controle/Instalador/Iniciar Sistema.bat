@echo off
echo ===========================================
echo     SISTEMA DE RESTAURANTE
echo ===========================================
echo.

REM Verifica se o backend existe
if not exist "restaurante-backend.exe" (
    echo ERRO: Arquivo restaurante-backend.exe nao encontrado!
    echo Execute o instalador novamente.
    pause
    exit /b 1
)

REM Verifica se as pastas dos frontends existem
if not exist "site" (
    echo ERRO: Pasta do painel do gerente nao encontrada!
    pause
    exit /b 1
)

if not exist "app" (
    echo ERRO: Pasta do app do garcom nao encontrada!
    pause
    exit /b 1
)

echo Iniciando servidores...
echo.

echo [1/3] Iniciando servidor back-end...
start "Servidor Back-end" "restaurante-backend.exe"

echo [2/3] Iniciando painel do gerente (porta 3000)...
start "Painel Gerente" cmd /c "npx serve -s site -l 3000 -p 3000"

echo [3/3] Iniciando app do garcom (porta 5173)...
start "App Garcom" cmd /c "npx serve -s app -l 5173 -p 5173"

echo.
echo Aguardando inicializacao dos servidores...
timeout /t 8 /nobreak > nul

echo.
echo ===========================================
echo      SISTEMA INICIADO COM SUCESSO!
echo ===========================================
echo.
echo URLs de acesso:
echo.
echo Painel do Gerente: http://localhost:3000
echo App do Garcom:     http://localhost:5173
echo.
echo Usuario padrao: admin
echo Senha padrao:     admin123
echo.
echo Pressione qualquer tecla para fechar esta janela...
echo Os servidores continuarão rodando em segundo plano.
echo.

pause > nul
