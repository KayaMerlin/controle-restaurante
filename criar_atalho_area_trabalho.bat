@echo off
echo ====================================
echo   CRIANDO ATALHO NA AREA DE TRABALHO
echo ====================================
echo.

echo Criando atalho para o Sistema Restaurante...

REM Caminho para o script de inicializacao
set "TARGET=%~dp0sistema_restaurante_https.bat"
set "SHORTCUT=%USERPROFILE%\Desktop\Sistema Restaurante.lnk"
set "ICON=%SystemRoot%\System32\SHELL32.dll,13"
set "WORKING_DIR=%~dp0"

echo Criando script VBScript temporario...
(
echo Set oWS = WScript.CreateObject("WScript.Shell"^)
echo sLinkFile = "%SHORTCUT%"
echo Set oLink = oWS.CreateShortcut(sLinkFile^)
echo oLink.TargetPath = "%TARGET%"
echo oLink.WorkingDirectory = "%WORKING_DIR%"
echo oLink.IconLocation = "%ICON%"
echo oLink.Description = "Sistema de Controle de Restaurante - Inicia automaticamente"
echo oLink.Save
) > "%TEMP%\CreateShortcut.vbs"

echo Executando script...
cscript //nologo "%TEMP%\CreateShortcut.vbs"

echo Limpando arquivos temporarios...
del "%TEMP%\CreateShortcut.vbs"

if exist "%SHORTCUT%" (
    echo.
    echo ====================================
    echo ✅ ATALHO CRIADO COM SUCESSO!
    echo ====================================
    echo.
    echo Local: %USERPROFILE%\Desktop\Sistema Restaurante.lnk
    echo.
    echo Agora voce pode clicar duas vezes no atalho
    echo para iniciar o sistema automaticamente!
    echo.
) else (
    echo.
    echo ❌ ERRO: Nao foi possivel criar o atalho
    echo.
)

pause
