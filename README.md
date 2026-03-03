# Sistema de Controle de Restaurante

Aplicação completa para gestão de restaurantes de pequeno e médio porte, composta por backend em Node.js, painel administrativo em React e aplicação web para garçons. Inclui integração em tempo real via WebSocket e banco de dados PostgreSQL para controle de mesas, produtos, ingredientes, comandas e relatórios.

## Objetivo

Centralizar a operação do restaurante em um único sistema: painel do gerente para cadastro de mesas, produtos, categorias e ingredientes com controle de estoque; aplicação para garçons para abertura de comandas e lançamento de pedidos; e API REST com WebSocket para sincronização em tempo real entre os módulos e geração de relatórios de vendas e estoque.

## Funcionalidades

- **Painel do gerente**: cadastro de mesas, categorias, produtos e ingredientes; definição de receitas (produto x ingredientes); controle de estoque com estoque mínimo e alertas; relatórios de vendas e de estoque.
- **Aplicação do garçom**: abertura e fechamento de comandas por mesa; inclusão de itens do cardápio; visualização de totais por comanda; impressão de comanda.
- **Backend**: API REST para todos os recursos; autenticação com JWT; atualização em tempo real de mesas e comandas via Socket.IO; baixa de estoque ao registrar pedidos; transações e validações nas operações críticas.
- **Segurança**: senhas com hash (bcrypt); rotas protegidas por middleware de autenticação; uso de variáveis de ambiente para credenciais e chave JWT.

## Requisitos

- Node.js 18 ou superior
- PostgreSQL 16 ou superior (ou versão compatível)

## Instalação

1. Clone o repositório ou faça o download do código.
2. Crie um banco de dados no PostgreSQL (por exemplo, `restaurante_db`). O diretório `Instalador` contém o script `criar_banco.sql` com a estrutura das tabelas e dados iniciais.
3. No backend (`Controle_Back`), crie um arquivo `.env` com as credenciais do banco e da aplicação (host, porta, nome do banco, usuário, senha, porta da API, `JWT_SECRET`). Exemplo:

   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_DATABASE=restaurante_db
   DB_USER=postgres
   DB_PASSWORD=sua_senha
   PORT=3001
   NODE_ENV=development
   JWT_SECRET=chave_jwt_segura
   ```

4. Instale as dependências e execute os serviços:
   - Backend: `cd Controle_Back`, `npm install`, `npm run dev` (porta 3001).
   - Painel do gerente: `cd Controle_Site`, `npm install`, `npm start` (porta 3000).
   - App do garçom: `cd "Controle app/controle-app-garcom"`, `npm install`, `npm run dev` (porta 5173).
5. Acesse o painel em `http://localhost:3000` e o app do garçom em `http://localhost:5173`. O script SQL de criação do banco pode definir um usuário padrão (por exemplo, login `admin` e senha `admin123`); altere ou remova em produção.

## Estrutura do projeto

- **Controle_Back**: backend Node.js (Express), configuração do banco, controllers, rotas, middleware de autenticação e servidor WebSocket (Socket.IO).
- **Controle_Site**: painel do gerente em React (telas de login, mesas, produtos, categorias, ingredientes, comandas, relatórios e impressão de comanda).
- **Controle app**: aplicação do garçom em React (Vite), páginas de mesas, comandas e serviços de API e Socket.
- **Instalador**: scripts e arquivos para gerar instalador Windows (Inno Setup) e script SQL de criação do banco.

## Uso

Com o banco configurado e os três serviços em execução, utilize o painel do gerente para cadastrar mesas, categorias, produtos e ingredientes e para consultar relatórios. Na aplicação do garçom, selecione a mesa, abra ou continue uma comanda, adicione os itens e finalize quando necessário. As alterações são refletidas em tempo real no painel.

## Licença

Projeto de portfólio; utilize conforme sua necessidade. Não há garantias de suporte ou manutenção.
