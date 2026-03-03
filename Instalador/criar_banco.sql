-- Script SQL para criar o banco de dados
CREATE DATABASE restaurante_db;
\c restaurante_db;

-- Criar tipos ENUM
CREATE TYPE status_mesa AS ENUM ('livre', 'ocupada');
CREATE TYPE status_comanda AS ENUM ('aberta', 'paga');
CREATE TYPE cargo_usuario AS ENUM ('garcom', 'gerente');

-- Criar tabelas
CREATE TABLE usuarios (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, login VARCHAR(50) UNIQUE NOT NULL, senha_hash VARCHAR(255) NOT NULL, cargo cargo_usuario NOT NULL DEFAULT 'garcom');
CREATE TABLE categorias (id SERIAL PRIMARY KEY, nome VARCHAR(100) UNIQUE NOT NULL);
CREATE TABLE ingredientes (id SERIAL PRIMARY KEY, nome VARCHAR(100) UNIQUE NOT NULL, unidade_medida VARCHAR(10) NOT NULL, quantidade_atual DECIMAL(10,3) DEFAULT 0, estoque_minimo DECIMAL(10,3) DEFAULT 0);
CREATE TABLE produtos (id SERIAL PRIMARY KEY, nome VARCHAR(255) NOT NULL, descricao TEXT, preco DECIMAL(10,2) NOT NULL, categoria_id INTEGER REFERENCES categorias(id));
CREATE TABLE receitas (id SERIAL PRIMARY KEY, produto_id INTEGER REFERENCES produtos(id) ON DELETE CASCADE, ingrediente_id INTEGER REFERENCES ingredientes(id) ON DELETE CASCADE, quantidade_necessaria DECIMAL(10,3) NOT NULL, UNIQUE(produto_id, ingrediente_id));
CREATE TABLE mesas (id SERIAL PRIMARY KEY, numero VARCHAR(50) UNIQUE NOT NULL, status status_mesa DEFAULT 'livre');
CREATE TABLE comandas (id SERIAL PRIMARY KEY, mesa_id INTEGER REFERENCES mesas(id), valor_total DECIMAL(10,2) DEFAULT 0, status status_comanda DEFAULT 'aberta', data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP, data_fechamento TIMESTAMP NULL);
CREATE TABLE comanda_itens (id SERIAL PRIMARY KEY, comanda_id INTEGER REFERENCES comandas(id) ON DELETE CASCADE, produto_id INTEGER REFERENCES produtos(id), quantidade INTEGER NOT NULL, preco_unitario_momento DECIMAL(10,2) NOT NULL, observacao TEXT);

-- Dados iniciais
INSERT INTO usuarios (nome, login, senha_hash, cargo) VALUES ('Administrador', 'admin', '$2a$10$wCo8n2h6rGoaW34hZplX5uY02a4iP5T5V5c9bsjBww8p5P2s4YgV.', 'gerente');

-- Categorias
INSERT INTO categorias (nome) VALUES 
    ('Pizzas'),
    ('Lanches'),
    ('Bebidas'),
    ('Sobremesas'),
    ('Pratos Principais');

-- Ingredientes
INSERT INTO ingredientes (nome, unidade_medida, quantidade_atual, estoque_minimo) VALUES
    ('Tomate', 'kg', 50, 5),
    ('Queijo Mussarela', 'kg', 30, 3),
    ('Farinha de Trigo', 'kg', 100, 10),
    ('Carne Moída', 'kg', 20, 5),
    ('Alface', 'un', 10, 2),
    ('Pão de Hambúrguer', 'un', 50, 10);

-- Mesas
INSERT INTO mesas (numero) VALUES 
    ('Mesa 01'), 
    ('Mesa 02'), 
    ('Mesa 03'),
    ('Mesa 04'),
    ('Mesa 05'),
    ('Mesa 06');

-- Produtos
INSERT INTO produtos (nome, descricao, preco, categoria_id) VALUES
    ('Pizza Margherita', 'Molho de tomate, queijo mussarela e manjericão', 35.00, 1),
    ('Pizza Calabresa', 'Molho de tomate, queijo mussarela e calabresa', 38.00, 1),
    ('Hambúrguer Artesanal', 'Hambúrguer 180g, queijo, alface, tomate', 28.00, 2),
    ('X-Bacon', 'Hambúrguer, bacon, queijo, alface, tomate', 32.00, 2),
    ('Refrigerante Lata', 'Lata 350ml', 6.00, 3),
    ('Suco Natural', 'Suco de frutas 500ml', 10.00, 3),
    ('Sorvete', 'Sorvete cremoso 200ml', 12.00, 4),
    ('Brownie', 'Brownie de chocolate com sorvete', 15.00, 4);
