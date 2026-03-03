# 📦 INSTALADOR - Sistema de Restaurante

## 🎯 O QUE É ISSO?

Este instalador transforma seu sistema completo em um **único arquivo executável** que qualquer cliente pode instalar no Windows sem conhecimentos técnicos!

## 📋 O QUE O INSTALADOR FAZ:

### ✅ Para o Cliente (Instalação Automática):
1. **Instala PostgreSQL** automaticamente
2. **Cria o banco de dados** e tabelas
3. **Insere dados iniciais** (usuário admin, mesas, etc.)
4. **Copia todos os arquivos** do sistema
5. **Cria ícone** na área de trabalho
6. **Configura tudo** para funcionar imediatamente

### ✅ Após Instalação:
- **Usuário:** admin
- **Senha:** admin123
- **Clique no ícone** → Sistema inicia automaticamente
- **URLs:** http://localhost:3000 (gerente) e http://localhost:5173 (garçom)

---

## 🚀 COMO CRIAR O INSTALADOR

### Pré-requisitos:
1. **Inno Setup** - [Baixar aqui](https://jrsoftware.org/isinfo.php)
2. **PostgreSQL Installer** - [Baixar aqui](https://www.postgresql.org/download/windows/)

### Passos:

1. **Baixe o PostgreSQL:**
   - Acesse: https://www.postgresql.org/download/windows/
   - Baixe a versão mais recente (.exe)
   - Renomeie para: `postgresql-installer.exe`
   - Coloque na pasta `Instalador/`

2. **Abra o Inno Setup:**
   - Abra o arquivo `roteiro.iss`
   - Clique em **Compile** (ou Ctrl+F9)
   - O arquivo `Setup-Restaurante.exe` será criado!

---

## 📁 ESTRUTURA FINAL

```
Instalador/
├── restaurante-backend.exe      ← Backend empacotado
├── site/                        ← Painel do gerente
├── app/                         ← App do garçom
├── criar_banco.sql             ← Script do banco
├── setup_final.bat             ← Configuração pós-instalação
├── Iniciar Sistema.bat         ← Inicializador
├── roteiro.iss                 ← Script do instalador
├── postgresql-installer.exe    ← PostgreSQL
└── Setup-Restaurante.exe       ← INSTALADOR FINAL! 🎉
```

---

## 🎊 RESULTADO FINAL

Seu cliente recebe **1 arquivo**: `Setup-Restaurante.exe`

**Execução:**
1. **Duplo clique** no arquivo
2. **"Próximo, próximo, instalar"**
3. **Aguarda instalação** (PostgreSQL + sistema)
4. **Ícone criado** na área de trabalho
5. **Pronto!** Sistema funcionando

---

## 🔧 PERSONALIZAÇÃO

### Alterar dados iniciais:
Edite `criar_banco.sql` para:
- Adicionar mais mesas
- Inserir produtos iniciais
- Configurar usuário diferente

### Alterar portas:
Se precisar mudar portas, edite o `.env` do backend antes de fazer o build.

---

## 📞 SUPORTE

**Problemas comuns:**
- **Firewall:** Permita conexões nas portas 3000, 3001, 5173
- **PostgreSQL:** Se falhar, instale manualmente primeiro
- **Permissões:** Execute como administrador

---

**🏆 PARABÉNS!** Você criou um **produto comercial profissional** com instalador automático!

🎯 **Seu sistema está pronto para vendas!**
