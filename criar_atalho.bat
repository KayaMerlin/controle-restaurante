@echo off
echo Criando atalho na area de trabalho...

set "TARGET=%~dp0Iniciar_Sistema_Windows.bat"
set "SHORTCUT=%USERPROFILE%\Desktop\Sistema Restaurante.lnk"
set "ICON=%SystemRoot%\System32\SHELL32.dll,13"

echo Set oWS = WScript.CreateObject("WScript.Shell") > CreateShortcut.vbs
echo sLinkFile = "%SHORTCUT%" >> CreateShortcut.vbs
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> CreateShortcut.vbs
echo oLink.TargetPath = "%TARGET%" >> CreateShortcut.vbs
echo oLink.WorkingDirectory = "%~dp0" >> CreateShortcut.vbs
echo oLink.IconLocation = "%ICON%" >> CreateShortcut.vbs
echo oLink.Description = "Sistema de Controle de Restaurante" >> CreateShortcut.vbs
echo oLink.Save >> CreateShortcut.vbs

cscript //nologo CreateShortcut.vbs
del CreateShortcut.vbs

echo Atalho criado com sucesso!
echo Local: %USERPROFILE%\Desktop\Sistema Restaurante.lnk
pause


