@echo off
echo ===========================================
echo   Sistema de Restaurante - Configuracao
echo ===========================================
echo.

echo Aguardando inicializacao do servico PostgreSQL...
timeout /t 15 /nobreak > nul

echo.
echo Configurando banco de dados...
echo.

REM Define variaveis de ambiente
set PGPASSWORD=postgres_password_123
set PGUSER=postgres
set PGDATABASE=postgres

REM Caminhos padrao do PostgreSQL
set PG_PATH="C:\Program Files\PostgreSQL\16\bin"
set SQL_FILE="%~dp0criar_banco.sql"

REM Verifica se o PostgreSQL esta instalado
if not exist %PG_PATH% (
    echo ERRO: PostgreSQL nao encontrado em %PG_PATH%
    echo Verifique se a instalacao foi bem-sucedida.
    pause
    exit /b 1
)

echo Criando banco de dados 'restaurante_db'...
%PG_PATH%\createdb.exe -U postgres restaurante_db 2>nul
if %errorlevel% neq 0 (
    echo AVISO: Banco pode ja existir, continuando...
)

echo.
echo Executando script SQL...
%PG_PATH%\psql.exe -U postgres -d restaurante_db -f %SQL_FILE%
if %errorlevel% neq 0 (
    echo ERRO: Falha ao executar script SQL
    pause
    exit /b 1
)

echo.
echo ===========================================
echo   CONFIGURACAO CONCLUIDA COM SUCESSO!
echo ===========================================
echo.
echo O sistema esta pronto para uso.
echo.
echo Para iniciar:
echo 1. Execute o arquivo "Iniciar Sistema.bat"
echo 2. O navegador abrira automaticamente
echo.
echo Usuario padrao: admin
echo Senha padrao: admin123
echo.
pause
