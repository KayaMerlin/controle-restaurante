#!/bin/bash

echo "🎯 OPÇÃO MAIS SIMPLES - USANDO DOCKER"
echo "===================================="
echo ""

echo "Se Wine estiver dando problemas, use Docker:"
echo ""
echo "# 1. Instalar Docker:"
echo "sudo apt install docker.io"
echo ""
echo "# 2. Executar Inno Setup em container Windows:"
echo "docker run --rm -v \$(pwd):/work -w /work mcr.microsoft.com/windows/servercore:ltsc2022 powershell.exe -Command '"
echo "Invoke-WebRequest -Uri https://jrsoftware.org/download.php/is.exe -OutFile innosetup.exe;"
echo "Start-Process innosetup.exe -ArgumentList \"/VERYSILENT\" -Wait;"
echo "& \"C:\Program Files (x86)\Inno Setup 6\ISCC.exe\" roteiro.iss"
echo "'"
echo ""
echo "⚠️  NOTA: Docker Windows requer Windows Host ou WSL2"
