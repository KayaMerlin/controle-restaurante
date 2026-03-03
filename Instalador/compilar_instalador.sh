#!/bin/bash

echo "🚀 COMPILADOR AUTOMÁTICO DO INSTALADOR - LINUX"
echo "=============================================="
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para log
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar se estamos no diretório correto
if [ ! -f "roteiro.iss" ]; then
    error "Arquivo roteiro.iss não encontrado!"
    error "Execute este script dentro da pasta Instalador"
    exit 1
fi

log "Verificando dependências do sistema..."

# Instalar Wine se não estiver instalado
if ! command -v wine &> /dev/null; then
    log "Instalando Wine..."
    sudo apt update
    sudo apt install -y wine-stable wine64 winetricks
    
    if [ $? -ne 0 ]; then
        error "Falha ao instalar Wine"
        exit 1
    fi
else
    log "Wine já está instalado"
fi

# Instalar .NET Framework para Wine
log "Instalando .NET Framework no Wine..."
winetricks dotnet48

if [ $? -ne 0 ]; then
    warning ".NET Framework pode já estar instalado"
fi

# Baixar e instalar Inno Setup via Wine
log "Baixando Inno Setup..."
wget -q https://jrsoftware.org/download.php/is.exe -O innosetup.exe

if [ ! -f "innosetup.exe" ]; then
    error "Falha ao baixar Inno Setup"
    exit 1
fi

log "Instalando Inno Setup no Wine..."
wine innosetup.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART

# Aguardar instalação
sleep 5

# Procurar ISCC.exe
ISCC_PATH="$HOME/.wine/drive_c/Program Files (x86)/Inno Setup 6/ISCC.exe"
if [ ! -f "$ISCC_PATH" ]; then
    ISCC_PATH="$HOME/.wine/drive_c/Program Files/Inno Setup 6/ISCC.exe"
fi

if [ ! -f "$ISCC_PATH" ]; then
    error "ISCC.exe não encontrado. Verifique a instalação do Inno Setup"
    exit 1
fi

log "Compilando instalador..."
log "Arquivo de saída: ../Setup-SistemaRestaurante.exe"

# Compilar o instalador
wine "$ISCC_PATH" roteiro.iss

if [ $? -eq 0 ]; then
    log "✅ COMPILAÇÃO CONCLUÍDA COM SUCESSO!"
    log "📁 Arquivo gerado: ../Setup-SistemaRestaurante.exe"
    ls -lh ../Setup-SistemaRestaurante.exe 2>/dev/null || warning "Arquivo não encontrado no local esperado"
else
    error "❌ FALHA NA COMPILAÇÃO!"
    exit 1
fi

log ""
log "🎉 INSTALADOR PRONTO PARA DISTRIBUIÇÃO!"
log "📦 Arquivo: Setup-SistemaRestaurante.exe (~400MB)"
log ""
log "📋 PRÓXIMOS PASSOS:"
log "1. Teste o instalador em uma VM Windows"
log "2. Distribua para seus clientes"
log "3. Forneça suporte inicial"
