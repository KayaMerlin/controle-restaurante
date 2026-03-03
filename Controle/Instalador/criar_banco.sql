-- Script SQL para criar o banco de dados do Sistema de Restaurante
-- Execute este script no PostgreSQL após a instalação

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS restaurante_db;
\c restaurante_db;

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

-- Criar tabela de receitas (relacionamento produto-ingrediente)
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

-- Criar índices para melhor performance
CREATE INDEX idx_comandas_mesa_status ON comandas(mesa_id, status);
CREATE INDEX idx_comanda_itens_comanda ON comanda_itens(comanda_id);
CREATE INDEX idx_receitas_produto ON receitas(produto_id);
CREATE INDEX idx_produtos_categoria ON produtos(categoria_id);

-- Inserir dados iniciais

-- Usuário administrador (senha: admin123 - hash do bcrypt)
INSERT INTO usuarios (nome, login, senha_hash, cargo) VALUES
('Administrador', 'admin', '$2a$10$wCo8n2h6rGoaW34hZplX5uY02a4iP5T5V5c9bsjBww8p5P2s4YgV.', 'gerente');

-- Categorias iniciais
INSERT INTO categorias (nome) VALUES
('Pratos Principais'),
('Bebidas'),
('Sobremesas'),
('Entradas');

-- Ingredientes iniciais
INSERT INTO ingredientes (nome, unidade_medida, quantidade_atual, estoque_minimo) VALUES
('Arroz', 'KG', 10.000, 5.000),
('Feijão', 'KG', 8.000, 4.000),
('Carne Bovina', 'KG', 15.000, 7.000),
('Frango', 'KG', 12.000, 6.000),
('Batata', 'KG', 20.000, 10.000),
('Tomate', 'KG', 6.000, 3.000),
('Cebola', 'KG', 4.000, 2.000),
('Alho', 'KG', 2.000, 1.000),
('Óleo de Soja', 'L', 5.000, 2.000),
('Sal', 'KG', 3.000, 1.000),
('Refrigerante Cola', 'L', 24.000, 12.000),
('Cerveja', 'UN', 50.000, 20.000),
('Água', 'L', 30.000, 15.000);

-- Produtos iniciais
INSERT INTO produtos (nome, descricao, preco, categoria_id) VALUES
('Arroz e Feijão', 'Clássico arroz e feijão brasileiro', 15.00, 1),
('Bife à Parmegiana', 'Bife empanado com molho de tomate e queijo', 35.00, 1),
('Frango à Milanesa', 'Peito de frango empanado', 28.00, 1),
('Batata Frita', 'Batata frita crocante', 12.00, 4),
('Refrigerante 350ml', 'Refrigerante de cola 350ml', 5.00, 2),
('Cerveja 600ml', 'Cerveja pilsen 600ml', 8.00, 2),
('Água Mineral', 'Água mineral sem gás 500ml', 3.00, 2),
('Pudim', 'Pudim de leite caseiro', 8.00, 3);

-- Receitas (relacionamentos produto-ingrediente)
INSERT INTO receitas (produto_id, ingrediente_id, quantidade_necessaria) VALUES
-- Arroz e Feijão
(1, 1, 0.200), -- 200g de Arroz
(1, 2, 0.150), -- 150g de Feijão
(1, 9, 0.030), -- 30ml de Óleo
(1, 10, 0.005), -- 5g de Sal

-- Bife à Parmegiana
(2, 3, 0.250), -- 250g de Carne Bovina
(2, 9, 0.050), -- 50ml de Óleo
(2, 10, 0.010), -- 10g de Sal

-- Frango à Milanesa
(3, 4, 0.300), -- 300g de Frango
(3, 9, 0.040), -- 40ml de Óleo
(3, 10, 0.008), -- 8g de Sal

-- Batata Frita
(4, 5, 0.400), -- 400g de Batata
(4, 9, 0.100), -- 100ml de Óleo
(4, 10, 0.005), -- 5g de Sal

-- Refrigerante 350ml
(5, 11, 0.350), -- 350ml de Refrigerante

-- Cerveja 600ml
(6, 12, 1.000), -- 1 unidade de Cerveja

-- Água Mineral
(7, 13, 0.500), -- 500ml de Água

-- Pudim (simplificado - não temos ingredientes cadastrados)
(8, 9, 0.100); -- 100ml de Óleo para exemplo

-- Mesas iniciais
INSERT INTO mesas (numero, status) VALUES
('Mesa 01', 'livre'),
('Mesa 02', 'livre'),
('Mesa 03', 'livre'),
('Mesa 04', 'livre'),
('Mesa 05', 'livre'),
('VIP 01', 'livre'),
('VIP 02', 'livre'),
('Bar 01', 'livre'),
('Bar 02', 'livre');

-- Mensagem de confirmação
SELECT 'Banco de dados criado com sucesso!' as status;
