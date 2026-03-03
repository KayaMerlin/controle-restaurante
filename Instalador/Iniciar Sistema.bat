@echo off
echo Iniciando sistema...
start "Back-end" "restaurante-backend.exe"
start "Gerente" cmd /c "npx serve -s site -l 3000"
start "Garcom" cmd /c "npx serve -s app -l 5173"
echo Sistema iniciado!
pause
