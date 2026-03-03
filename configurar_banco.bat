@echo off
chcp 65001 >nul
echo.
echo ================================================================
echo   CONFIGURAÇÃO DO BANCO DE DADOS POSTGRESQL
echo ================================================================
echo.

REM Verificar se PostgreSQL está instalado
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ PostgreSQL não encontrado no PATH do sistema
    echo.
    echo Por favor, adicione o PostgreSQL ao PATH ou use o pgAdmin 4
    echo.
    echo ALTERNATIVA: Usar pgAdmin 4
    echo ========================================
    echo 1. Abra o pgAdmin 4
    echo 2. Conecte ao servidor PostgreSQL
    echo 3. Clique com botão direito em "Databases"
    echo 4. Selecione "Create" ^> "Database..."
    echo 5. Nome: restaurante_db
    echo 6. Clique em "Save"
    echo 7. Clique com botão direito no banco "restaurante_db"
    echo 8. Selecione "Query Tool"
    echo 9. Copie e cole o conteúdo do arquivo:
    echo    Instalador\criar_banco.sql
    echo    (PULE a primeira linha "CREATE DATABASE")
    echo    (PULE a segunda linha "\c restaurante_db")
    echo 10. Execute (F5 ou botão ▶)
    echo.
    pause
    exit /b 1
)

echo ✅ PostgreSQL encontrado!
echo.

REM Solicitar senha do postgres
set /p DB_PASSWORD="Digite a senha do usuário 'postgres' (padrão: postgres): "
if "%DB_PASSWORD%"=="" set DB_PASSWORD=postgres

echo.
echo Criando banco de dados...
echo.

REM Tentar criar o banco
psql -U postgres -c "DROP DATABASE IF EXISTS restaurante_db;" 2>nul
psql -U postgres -c "CREATE DATABASE restaurante_db;"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Erro ao criar banco de dados
    echo.
    echo Tente usar o pgAdmin 4 manualmente:
    echo 1. Abra o pgAdmin 4
    echo 2. Crie o banco "restaurante_db"
    echo 3. Execute o script: Instalador\criar_banco.sql
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Banco de dados criado!
echo.
echo Criando tabelas e dados iniciais...
echo.

REM Executar script SQL (pulando as primeiras 3 linhas)
powershell -Command "Get-Content 'Instalador\criar_banco.sql' | Select-Object -Skip 3 | psql -U postgres -d restaurante_db"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠️  Aviso: Pode haver erros, mas o banco pode estar configurado
    echo.
) else (
    echo.
    echo ✅ Tabelas e dados criados com sucesso!
    echo.
)

REM Criar arquivo .env se não existir
if not exist "Controle_Back\.env" (
    echo.
    echo Criando arquivo .env...
    (
        echo # Configuração do Banco de Dados PostgreSQL
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo DB_NAME=restaurante_db
        echo DB_USER=postgres
        echo DB_PASSWORD=%DB_PASSWORD%
        echo.
        echo # Configuração do Servidor
        echo PORT=3001
        echo NODE_ENV=development
        echo.
        echo # JWT
        echo JWT_SECRET=seu_segredo_super_secreto_aqui_mude_em_producao
    ) > "Controle_Back\.env"
    echo ✅ Arquivo .env criado!
)

echo.
echo ================================================================
echo   ✅ CONFIGURAÇÃO CONCLUÍDA!
echo ================================================================
echo.
echo Banco de dados: restaurante_db
echo Usuário: postgres
echo.
echo Dados criados:
echo   ✅ Usuário admin (senha: admin123)
echo   ✅ 5 Categorias
echo   ✅ 6 Ingredientes
echo   ✅ 6 Mesas
echo   ✅ 8 Produtos
echo.
echo PRÓXIMO PASSO:
echo   Execute: sistema_iphone.bat
echo   ou clique no atalho da área de trabalho
echo.
echo ================================================================
pause


