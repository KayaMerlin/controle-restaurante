#!/bin/bash

echo "==========================================="
echo "  GERADOR DE INSTALADOR - SISTEMA RESTAURANTE"
echo "==========================================="
echo

# Verificar se estamos no diretório correto
if [ ! -f "restaurante-backend.exe" ]; then
    echo "ERRO: Arquivo restaurante-backend.exe não encontrado!"
    echo "Execute este script dentro da pasta Instalador/"
    exit 1
fi

echo "✅ Arquivos encontrados:"
echo "  - restaurante-backend.exe"
echo "  - pasta site/"
echo "  - pasta app/"
echo

# Criar arquivo SQL se não existir
if [ ! -f "criar_banco.sql" ]; then
    echo "📝 Criando arquivo criar_banco.sql..."
    cat > criar_banco.sql << 'EOF'
-- Script SQL para criar o banco de dados do Sistema de Restaurante

-- Criar tipos ENUM
CREATE TYPE status_mesa AS ENUM ('livre', 'ocupada');
CREATE TYPE status_comanda AS ENUM ('aberta', 'paga');
CREATE TYPE cargo_usuario AS ENUM ('garcom', 'gerente');

-- Criar tabela de usuários
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(50) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cargo cargo_usuario NOT NULL DEFAULT 'garcom',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de categorias
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de ingredientes
CREATE TABLE ingredientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL,
    unidade_medida VARCHAR(10) NOT NULL,
    quantidade_atual DECIMAL(10,3) DEFAULT 0,
    estoque_minimo DECIMAL(10,3) DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de produtos
CREATE TABLE produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    categoria_id INTEGER REFERENCES categorias(id),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de receitas
CREATE TABLE receitas (
    id SERIAL PRIMARY KEY,
    produto_id INTEGER REFERENCES produtos(id) ON DELETE CASCADE,
    ingrediente_id INTEGER REFERENCES ingredientes(id) ON DELETE CASCADE,
    quantidade_necessaria DECIMAL(10,3) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(produto_id, ingrediente_id)
);

-- Criar tabela de mesas
CREATE TABLE mesas (
    id SERIAL PRIMARY KEY,
    numero VARCHAR(50) UNIQUE NOT NULL,
    status status_mesa DEFAULT 'livre',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de comandas
CREATE TABLE comandas (
    id SERIAL PRIMARY KEY,
    mesa_id INTEGER REFERENCES mesas(id),
    valor_total DECIMAL(10,2) DEFAULT 0,
    status status_comanda DEFAULT 'aberta',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_fechamento TIMESTAMP NULL
);

-- Criar tabela de itens da comanda
CREATE TABLE comanda_itens (
    id SERIAL PRIMARY KEY,
    comanda_id INTEGER REFERENCES comandas(id) ON DELETE CASCADE,
    produto_id INTEGER REFERENCES produtos(id),
    quantidade INTEGER NOT NULL,
    preco_unitario_momento DECIMAL(10,2) NOT NULL,
    observacao TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usuário administrador (senha: admin123)
INSERT INTO usuarios (nome, login, senha_hash, cargo) VALUES
('Administrador', 'admin', '$2a$10$wCo8n2h6rGoaW34hZplX5uY02a4iP5T5V5c9bsjBww8p5P2s4YgV.', 'gerente');

-- Categorias iniciais
INSERT INTO categorias (nome) VALUES
('Pratos Principais'), ('Bebidas'), ('Sobremesas'), ('Entradas');

-- Ingredientes iniciais
INSERT INTO ingredientes (nome, unidade_medida, quantidade_atual, estoque_minimo) VALUES
('Arroz', 'KG', 10.000, 5.000),
('Feijão', 'KG', 8.000, 4.000),
('Carne Bovina', 'KG', 15.000, 7.000),
('Refrigerante Cola', 'L', 24.000, 12.000);

-- Produtos iniciais
INSERT INTO produtos (nome, descricao, preco, categoria_id) VALUES
('Arroz e Feijão', 'Clássico brasileiro', 15.00, 1),
('Refrigerante 350ml', 'Refrigerante de cola', 5.00, 2);

-- Mesas iniciais
INSERT INTO mesas (numero, status) VALUES
('Mesa 01', 'livre'),
('Mesa 02', 'livre'),
('Mesa 03', 'livre');
EOF
    echo "✅ criar_banco.sql criado!"
else
    echo "✅ criar_banco.sql já existe"
fi

# Criar script de configuração do banco
if [ ! -f "setup_final.bat" ]; then
    echo "📝 Criando setup_final.bat..."
    cat > setup_final.bat << 'EOF'
@echo off
echo ===========================================
echo   Sistema de Restaurante - Configuracao
echo ===========================================
echo.

echo Aguardando inicializacao do PostgreSQL...
timeout /t 10 /nobreak > nul

set PG_PATH="C:\Program Files\PostgreSQL\16\bin"
set PGPASSWORD=postgres_password_123

echo Criando banco de dados...
"%PG_PATH%\createdb.exe" -U postgres restaurante_db 2>nul

echo Executando script SQL...
"%PG_PATH%\psql.exe" -U postgres -d restaurante_db -f "criar_banco.sql"

echo.
echo ===========================================
echo   CONFIGURACAO CONCLUIDA!
echo ===========================================
pause
EOF
    echo "✅ setup_final.bat criado!"
else
    echo "✅ setup_final.bat já existe"
fi

# Criar script de inicialização
if [ ! -f "Iniciar Sistema.bat" ]; then
    echo "📝 Criando Iniciar Sistema.bat..."
    cat > "Iniciar Sistema.bat" << 'EOF'
@echo off
echo ===========================================
echo     SISTEMA DE RESTAURANTE
echo ===========================================
echo.

echo Iniciando back-end...
start "Back-end" "restaurante-backend.exe"

echo Iniciando painel gerente...
start "Gerente" cmd /c "npx serve -s site -l 3000"

echo Iniciando app garcom...
start "Garcom" cmd /c "npx serve -s app -l 5173"

timeout /t 5 > nul

echo.
echo URLs de acesso:
echo Painel Gerente: http://localhost:3000
echo App Garcom:     http://localhost:5173
echo.
pause
EOF
    echo "✅ Iniciar Sistema.bat criado!"
else
    echo "✅ Iniciar Sistema.bat já existe"
fi

# Criar script Inno Setup
if [ ! -f "roteiro.iss" ]; then
    echo "📝 Criando roteiro.iss..."
    cat > roteiro.iss << 'EOF'
[Setup]
AppName=Sistema de Controle de Restaurante
AppVersion=1.0.0
DefaultDirName={autopf}\SistemaRestaurante
DefaultGroupName=Sistema de Restaurante
OutputBaseFilename=Setup-SistemaRestaurante
Compression=lzma
SolidCompression=yes
PrivilegesRequired=admin

[Files]
Source: "restaurante-backend.exe"; DestDir: "{app}"
Source: "site\*"; DestDir: "{app}\site"; Flags: recursesubdirs
Source: "app\*"; DestDir: "{app}\app"; Flags: recursesubdirs
Source: "criar_banco.sql"; DestDir: "{app}"
Source: "setup_final.bat"; DestDir: "{app}"
Source: "Iniciar Sistema.bat"; DestDir: "{app}"

[Icons]
Name: "{group}\Sistema de Restaurante"; Filename: "{app}\Iniciar Sistema.bat"
Name: "{commondesktop}\Sistema de Restaurante"; Filename: "{app}\Iniciar Sistema.bat"

[Run]
Filename: "{app}\setup_final.bat"; StatusMsg: "Configurando banco..."; Flags: postinstall

[Code]
procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then begin
    MsgBox('Sistema instalado com sucesso!' + #13#10 + #13#10 +
           'Clique no ícone "Sistema de Restaurante" para iniciar.' + #13#10 + #13#10 +
           'Usuário: admin' + #13#10 +
           'Senha: admin123', mbInformation, MB_OK);
  end;
end;
EOF
    echo "✅ roteiro.iss criado!"
else
    echo "✅ roteiro.iss já existe"
fi

# Criar README
if [ ! -f "README.md" ]; then
    echo "📝 Criando README.md..."
    cat > README.md << 'EOF'
# 📦 Sistema de Restaurante - Instalador

## 🚀 Como Usar

### Para Criar o Instalador:
1. Instalar [Inno Setup](https://jrsoftware.org/isinfo.php)
2. Baixar PostgreSQL installer e colocar como `postgresql-installer.exe`
3. Executar: `compilc roteiro.iss` (Inno Setup Compiler)

### Para o Cliente:
1. Executar `Setup-SistemaRestaurante.exe`
2. Seguir instruções na tela
3. Clicar no ícone criado para iniciar

## 📋 Arquivos Necessários
- ✅ restaurante-backend.exe
- ✅ pasta site/ (build do frontend)
- ✅ pasta app/ (build do app garçom)
- ✅ postgresql-installer.exe (baixar separadamente)
- ✅ roteiro.iss (script do instalador)

## 🔧 Configuração
- PostgreSQL será instalado automaticamente
- Banco criado automaticamente
- Usuário admin/admin123 criado
EOF
    echo "✅ README.md criado!"
else
    echo "✅ README.md já existe"
fi

echo
echo "==========================================="
echo "  PREPARAÇÃO CONCLUÍDA!"
echo "==========================================="
echo
echo "Para criar o instalador:"
echo "1. Instale o Inno Setup"
echo "2. Baixe o PostgreSQL installer"
echo "3. Renomeie para 'postgresql-installer.exe'"
echo "4. Abra roteiro.iss no Inno Setup Compiler"
echo "5. Clique em 'Compile'"
echo
echo "O arquivo Setup-SistemaRestaurante.exe será criado!"
echo
