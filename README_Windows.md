# 🍽️ Sistema de Restaurante - Windows

## 🚀 Como executar neste computador

### Pré-requisitos:
- ✅ **Node.js** (versão 18 ou superior)
- ✅ **PostgreSQL** (versão 16)
- ✅ **Git** (opcional)

### Passo 1: Configuração inicial
1. Execute o arquivo `configurar_sistema.bat`
2. Este script irá:
   - Verificar se Node.js está instalado
   - Verificar se PostgreSQL está instalado
   - Instalar todas as dependências
   - Construir os frontends

### Passo 2: Configurar o banco de dados
1. Abra o pgAdmin ou psql
2. Conecte ao PostgreSQL
3. Execute o script `Instalador\criar_banco.sql`
4. Isso criará:
   - Banco `restaurante_db`
   - Tabelas necessárias
   - Usuário admin (admin/admin123)
   - Dados iniciais

### Passo 3: Executar o sistema
1. Execute `Iniciar_Sistema_Windows.bat`
2. Ou execute `criar_atalho.bat` para criar um atalho na área de trabalho

### URLs de acesso:
- **Painel Gerente:** http://localhost:3000
- **App Garçom:** http://localhost:5173
- **API Backend:** http://localhost:3001

### Usuário padrão:
- **Login:** admin
- **Senha:** admin123

---

## 📁 Estrutura do projeto

```
controle/
├── Controle_Back/          # Backend Node.js (API)
├── Controle_Site/          # Painel do Gerente (React)
├── Controle app/           # App do Garçom (React)
├── Instalador/             # Arquivos para distribuição
├── configurar_sistema.bat  # Script de configuração
├── Iniciar_Sistema_Windows.bat # Script de inicialização
└── criar_atalho.bat       # Cria atalho na área de trabalho
```

---

## 🔧 Instalação manual (se necessário)

### Node.js
```cmd
# Baixe de: https://nodejs.org/
# Instale a versão LTS
node --version  # Deve mostrar v18.x.x ou superior
```

### PostgreSQL
```cmd
# Baixe de: https://www.postgresql.org/download/windows/
# Instale com configurações padrão
# Lembre da senha do usuário postgres
```

### Dependências
```cmd
# Backend
cd Controle_Back
npm install

# Frontend Gerente
cd ..\Controle_Site
npm install
npm run build

# App Garçom
cd ..\Controle app\controle-app-garcom
npm install
```

---

## 🐛 Problemas comuns

### Erro: "npm não é reconhecido"
- Instale o Node.js novamente
- Reinicie o computador
- Verifique se está no PATH

### Erro: "PostgreSQL não encontrado"
- Instale o PostgreSQL
- Verifique se está no caminho: `C:\Program Files\PostgreSQL\16\bin`
- Execute como administrador

### Porta já em uso
- Mude as portas no arquivo `.env` do backend
- Ou mate os processos usando as portas

### Firewall bloqueando
- Permita conexões nas portas 3000, 3001, 5173
- Execute como administrador

---

## 📞 Suporte

Se tiver problemas:
1. Execute `configurar_sistema.bat` como administrador
2. Verifique se todas as dependências estão instaladas
3. Teste cada componente separadamente

**URLs para download:**
- Node.js: https://nodejs.org/
- PostgreSQL: https://www.postgresql.org/download/windows/

---

## 🔧 Solução de Problemas

### Scripts de Diagnóstico Disponíveis:

#### Diagnóstico Geral:
- **`diagnostico.bat`** - Verifica todo o sistema automaticamente
- **`INICIAR_AQUI.bat`** - Guia passo-a-passo completo

#### Testes Específicos:
- **`teste_servidor_simples.bat`** - Testa servidor SEM banco de dados
- **`teste_rapido.bat`** - Teste rápido do backend completo
- **`teste_backend_debug.bat`** - Debug detalhado com janela mantida aberta
- **`teste_com_log.bat`** - Gera log completo em `debug_log.txt`
- **`testar_componentes.bat`** - Testa cada componente individualmente

#### Utilitários:
- **`limpar_processos.bat`** - Mata processos presos e libera portas
- **`instalar_nodejs.bat`** - Instala Node.js automaticamente
- **`configurar_sistema.bat`** - Instala todas as dependências

#### Sistema Completo:
- **`iniciar_servicos.bat`** - Inicia todos os serviços juntos e mantém rodando
- **`Iniciar_Sistema_Windows.bat`** - Versão anterior (menos robusta)

### Problemas Comuns e Soluções:

#### ❌ "localhost recusou a conexão"
**Solução:**
1. Execute `diagnostico.bat` para ver o que está faltando
2. Execute `teste_rapido.bat` para testar o backend
3. Execute `limpar_processos.bat` para liberar portas

#### ❌ "Node.js não é reconhecido"
**Solução:**
1. Execute `instalar_nodejs.bat` como administrador
2. Reinicie o computador
3. Execute `diagnostico.bat` novamente

#### ❌ Janelas fecham instantaneamente
**Solução:**
1. Execute `testar_componentes.bat` para diagnóstico detalhado
2. Verifique mensagens de erro nas janelas
3. Execute `limpar_processos.bat` antes de reiniciar

#### ❌ "vite não é reconhecido"
**Solução:**
1. Execute `configurar_sistema.bat` para instalar dependências dos frontends
2. Ou execute manualmente: `npm install` nas pastas dos frontends

#### ❌ Build do gerente não encontrado
**Solução:**
1. Vá para `Controle_Site` e execute `npm install --legacy-peer-deps`
2. Execute `npm run build`
3. Execute `iniciar_servicos.bat` novamente

#### ❌ Porta já está em uso
**Solução:**
1. Execute `limpar_processos.bat`
2. Verifique se há outros programas usando as portas 3000, 3001, 5173
3. Use `netstat -ano | findstr :PORTA` para verificar

#### ✅ Sistema funcionando mas localhost não carrega
**Solução:**
1. Aguarde 10-15 segundos após iniciar os serviços
2. Verifique se todas as 3 janelas estão abertas
3. Teste `http://localhost:3001/health` primeiro (backend)

---

## 🌐 Acesso pela Rede Local

O sistema foi configurado para permitir acesso pela rede local:

### Configuração Automática:
- Execute `sistema_restaurante.bat` - detecta IP automaticamente
- Mostra endereços locais E de rede
- App do garçom configurado para aceitar conexões de rede

### URLs de Rede:
```
Painel Gerente: http://[SEU_IP]:3000
App Garçom:     http://[SEU_IP]:5173
API Backend:    http://[SEU_IP]:3001
```

### Como Usar:
1. Execute o sistema no computador principal
2. Anote o IP mostrado (ex: 192.168.1.100)
3. Em outros dispositivos, acesse usando esse IP
4. Todos devem estar na mesma rede WiFi

### Arquivo de Instruções:
- `INSTRUCOES_REDE.txt` - Guia completo sobre acesso pela rede
- `INSTRUCOES_IPHONE.txt` - Guia específico para iPhone com HTTPS

---

## 📱 Suporte a iPhone e Dispositivos Móveis

### HTTPS Automático:
O sistema gera automaticamente certificados SSL para acesso seguro pelo iPhone e outros dispositivos móveis.

### Como Configurar:
1. Execute `setup_https.bat` para gerar certificados
2. Execute `sistema_restaurante_https.bat` para iniciar
3. No iPhone: Aceite o certificado quando solicitado

### URLs Seguras:
```
Painel Gerente: https://[IP_LOCAL]:3000
App Garçom:     https://[IP_LOCAL]:5173
```

---

**🎉 Pronto! Seu sistema está funcionando no Windows com acesso pela rede!**

