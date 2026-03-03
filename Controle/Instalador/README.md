# 📦 Sistema de Restaurante - Instalador

Este diretório contém todos os arquivos necessários para criar um instalador completo do Sistema de Controle de Restaurante.

## 📋 Pré-requisitos

### Para Criar o Instalador:
1. **Inno Setup** - [Baixar aqui](https://jrsoftware.org/isinfo.php)
2. **PostgreSQL** - [Baixar installer](https://www.postgresql.org/download/windows/)
3. **Node.js** (já usado nos projetos)

### Para o Cliente Final:
- **Windows 10 ou superior**
- **Conexão com internet** (durante instalação)
- **Privilégios de administrador**

## 🚀 Como Criar o Instalador

### Passo 1: Preparar os Arquivos
```bash
# 1. Build do backend
cd Controle_Back
npm run build

# 2. Build do frontend gerente
cd ../Controle_Site
npm run build

# 3. Build do app garçom
cd "../Controle app/controle-app-garcom"
npm run build

# 4. Copiar arquivos para Instalador/
# (Já feito automaticamente pelos scripts acima)
```

### Passo 2: Baixar PostgreSQL
1. Acesse: https://www.postgresql.org/download/windows/
2. Baixe a versão mais recente (arquivo .exe)
3. Renomeie para `postgresql-installer.exe`
4. Coloque na pasta `Instalador/`

### Passo 3: Compilar com Inno Setup
1. Abra o Inno Setup Compiler
2. Abra o arquivo `roteiro.iss`
3. Clique em **Compile** (Ctrl+F9)
4. O arquivo `Setup-SistemaRestaurante.exe` será criado na pasta pai

## 📁 Estrutura dos Arquivos

```
Instalador/
├── restaurante-backend.exe      # Backend empacotado
├── site/                        # Frontend do gerente
├── app/                         # App do garçom
├── criar_banco.sql             # Script SQL
├── setup_final.bat             # Configuração pós-instalação
├── Iniciar Sistema.bat         # Inicializador do sistema
├── roteiro.iss                 # Script do Inno Setup
└── postgresql-installer.exe    # PostgreSQL (baixar separadamente)
```

## 🖥️ Processo de Instalação (Cliente)

### O que o instalador faz:
1. **Verifica sistema** (Windows 10+)
2. **Instala PostgreSQL** automaticamente
3. **Copia arquivos** do sistema
4. **Executa configuração** do banco
5. **Cria atalhos** na área de trabalho

### Após instalação:
- Ícone "Sistema de Restaurante" na área de trabalho
- Pasta `C:\Program Files\SistemaRestaurante\`

## 🔧 Configuração Manual (se necessário)

### PostgreSQL
- **Porta:** 5432
- **Usuário:** postgres
- **Senha:** postgres_password_123
- **Banco:** restaurante_db

### URLs de Acesso
- **Painel Gerente:** http://localhost:3000
- **App Garçom:** http://localhost:5173
- **API Backend:** http://localhost:3001

## 🐛 Troubleshooting

### Problema: "PostgreSQL não encontrado"
**Solução:** Instalar PostgreSQL manualmente e executar `setup_final.bat`

### Problema: "Porta já em uso"
**Solução:** Alterar portas no arquivo `.env` do backend

### Problema: "Erro de conexão"
**Solução:** Verificar se PostgreSQL está rodando e credenciais corretas

## 📞 Suporte

Para suporte técnico:
1. Verificar logs em `C:\Program Files\SistemaRestaurante\`
2. Executar como administrador
3. Verificar portas disponíveis

## 🔄 Atualização

Para atualizar o sistema:
1. Fazer backup do banco de dados
2. Desinstalar versão anterior
3. Instalar nova versão
4. Restaurar backup se necessário

## 📋 Lista de Verificação Pré-Instalação

- ✅ Inno Setup instalado
- ✅ PostgreSQL installer baixado
- ✅ Builds criados (backend, site, app)
- ✅ Arquivos na pasta correta
- ✅ Script `roteiro.iss` configurado
- ✅ Teste em máquina virtual (recomendado)

---

**🎉 Com este instalador, seu cliente terá uma experiência de instalação profissional e sem complicações!**
