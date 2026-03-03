@echo off
chcp 65001 >nul
echo.
echo ================================================================
echo   ATIVAR BANCO DE DADOS POSTGRESQL
echo ================================================================
echo.

echo Este script vai configurar o sistema para usar PostgreSQL
echo ao invés de dados em memória.
echo.

REM Backup das rotas em memória
if not exist "Controle_Back\src\routes\mesaRoutes_memoria.js" (
    echo Fazendo backup das rotas em memória...
    copy "Controle_Back\src\routes\mesaRoutes.js" "Controle_Back\src\routes\mesaRoutes_memoria.js" >nul
    copy "Controle_Back\src\routes\produtoRoutes.js" "Controle_Back\src\routes\produtoRoutes_memoria.js" >nul
    copy "Controle_Back\src\routes\comandaRoutes.js" "Controle_Back\src\routes\comandaRoutes_memoria.js" >nul
    echo ✅ Backup criado
)

echo.
echo Ativando rotas com banco de dados...

REM Substituir rotas
copy /Y "Controle_Back\src\routes\mesaRoutes_db.js" "Controle_Back\src\routes\mesaRoutes.js" >nul
copy /Y "Controle_Back\src\routes\produtoRoutes_db.js" "Controle_Back\src\routes\produtoRoutes.js" >nul
copy /Y "Controle_Back\src\routes\comandaRoutes_db.js" "Controle_Back\src\routes\comandaRoutes.js" >nul

echo ✅ Rotas atualizadas para usar PostgreSQL
echo.

REM Verificar se .env existe
if not exist "Controle_Back\.env" (
    echo.
    echo ⚠️  Arquivo .env não encontrado!
    echo.
    echo Criando .env com configurações padrão...
    (
        echo # Configuração do Banco de Dados PostgreSQL
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo DB_NAME=restaurante_db
        echo DB_USER=postgres
        echo DB_PASSWORD=postgres
        echo.
        echo # Configuração do Servidor
        echo PORT=3001
        echo NODE_ENV=development
        echo.
        echo # JWT
        echo JWT_SECRET=seu_segredo_super_secreto_aqui
    ) > "Controle_Back\.env"
    echo ✅ Arquivo .env criado
    echo.
    echo ⚠️  IMPORTANTE: Edite o arquivo Controle_Back\.env
    echo    e coloque a senha correta do PostgreSQL em DB_PASSWORD
    echo.
)

echo.
echo ================================================================
echo   ✅ BANCO DE DADOS ATIVADO!
echo ================================================================
echo.
echo O sistema agora está configurado para usar PostgreSQL.
echo.
echo PRÓXIMOS PASSOS:
echo.
echo 1. Configure o banco de dados (se ainda não fez):
echo    - Execute: configurar_banco.bat
echo    OU
echo    - Use pgAdmin 4 para criar o banco manualmente
echo.
echo 2. Verifique o arquivo: Controle_Back\.env
echo    - Senha do PostgreSQL está correta?
echo.
echo 3. Reinicie o backend:
echo    - Execute: reiniciar_backend.bat
echo    OU
echo    - Feche e abra novamente o sistema
echo.
echo ================================================================
echo.
pause


