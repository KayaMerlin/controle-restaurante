@echo off
echo ====================================
echo   CONFIGURANDO HTTPS PARA iPHONE
echo ====================================
echo.

echo [PASSO 1] Verificando OpenSSL...
openssl version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ OpenSSL nao encontrado
    echo.
    echo SOLUCOES:
    echo.
    echo 1. Instale Git for Windows (inclui OpenSSL)
    echo 2. Use: winget install --id Git.Git
    echo 3. Ou baixe OpenSSL de: https://slproweb.com/products/Win32OpenSSL.html
    echo.
    echo Alternativa: Use sistema_http_simples.bat (funciona no iPhone)
    echo.
    pause
    exit /b 1
)
echo ✅ OpenSSL encontrado

echo.
echo [PASSO 2] Criando diretorio para certificados...
cd "C:\Users\ariane rabelo\Documents\controle"
if not exist "certificados" mkdir certificados
cd certificados

echo.
echo [PASSO 3] Gerando certificado simples...
echo (certificado valido por 365 dias)
echo.

REM Gerar certificado auto-assinado simples
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"

if not exist "key.pem" (
    echo ❌ Falha ao gerar chave privada
    pause
    exit /b 1
)

if not exist "cert.pem" (
    echo ❌ Falha ao gerar certificado
    pause
    exit /b 1
)

echo.
echo ====================================
echo   CERTIFICADO HTTPS CRIADO!
echo ====================================
echo.
echo Arquivos gerados:
echo - key.pem  (chave privada)
echo - cert.pem (certificado)
echo.
echo ✅ PRONTO PARA HTTPS!
echo.
echo Agora execute: sistema_restaurante_https.bat
echo.
echo NO iPHONE:
echo 1. Use https://[SEU_IP]:5173
echo 2. Aceite o certificado quando perguntado
echo 3. Funciona perfeitamente!
echo.
echo Se nao funcionar, use: sistema_http_simples.bat
echo.
pause
