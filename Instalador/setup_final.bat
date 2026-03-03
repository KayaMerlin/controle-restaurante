@echo off
echo Configurando banco de dados...
set PGPASSWORD=postgres_password_123
set PG_PATH="C:\Program Files\PostgreSQL\16\bin"

"%PG_PATH%\createdb.exe" -U postgres restaurante_db 2>nul
"%PG_PATH%\psql.exe" -U postgres -d restaurante_db -f "criar_banco.sql"
echo Configuracao concluida!
pause
