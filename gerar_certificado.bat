@echo off
echo ====================================
echo   GERANDO CERTIFICADO HTTPS
echo ====================================
echo.

echo Gerando certificado auto-assinado para desenvolvimento...
echo (Isso permite acesso HTTPS seguro pelo iPhone)
echo.

cd "C:\Users\ariane rabelo\Documents\controle"

REM Criar diretorio para certificados se nao existir
if not exist "certificados" mkdir certificados

cd certificados

echo Gerando chave privada...
openssl genrsa -out key.pem 2048

echo Gerando certificado auto-assinado...
openssl req -new -x509 -key key.pem -out cert.pem -days 365 -subj "/C=BR/ST=SP/L=SaoPaulo/O=Restaurante/CN=localhost"

echo.
echo ====================================
echo   CERTIFICADO CRIADO!
echo ====================================
echo.
echo Arquivos gerados:
echo - key.pem  (chave privada)
echo - cert.pem (certificado)
echo.
echo Agora execute: sistema_restaurante.bat
echo.
echo IMPORTANTE: No iPhone, aceite o certificado quando perguntado.
echo.
pause

