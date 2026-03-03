const express = require('express');
const router = express.Router();

let produtos = [
  { id: 1, nome: 'Pizza Margherita', preco: 35.00, categoria_id: 1, descricao: 'Pizza tradicional', disponivel: true },
  { id: 2, nome: 'Hambúrguer Artesanal', preco: 28.00, categoria_id: 2, descricao: 'Hambúrguer premium', disponivel: true },
  { id: 3, nome: 'Refrigerante', preco: 6.00, categoria_id: 3, descricao: 'Lata 350ml', disponivel: true },
];
let nextId = 4;

router.get('/', (req, res) => {
  console.log('📋 Listando produtos:', produtos.length);
  res.json(produtos);
});

router.get('/:id', (req, res) => {
  const produto = produtos.find(p => p.id === parseInt(req.params.id));
  if (!produto) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  res.json(produto);
});

router.post('/', (req, res) => {
  const { nome, preco, categoria_id, descricao, disponivel } = req.body;
  
  console.log('📥 Criando novo produto:', nome);
  
  const novoProduto = {
    id: nextId++,
    nome,
    preco: parseFloat(preco),
    categoria_id: categoria_id || null,
    descricao: descricao || '',
    disponivel: disponivel !== false,
  };
  
  produtos.push(novoProduto);
  console.log('✅ Produto criado:', novoProduto.nome);
  
  res.status(201).json(novoProduto);
});

router.put('/:id', (req, res) => {
  const index = produtos.findIndex(p => p.id === parseInt(req.params.id));
  
  if (index === -1) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  
  console.log('📝 Atualizando produto:', req.params.id);
  
  produtos[index] = {
    ...produtos[index],
    ...req.body,
    id: produtos[index].id,
  };
  
  console.log('✅ Produto atualizado:', produtos[index].nome);
  res.json(produtos[index]);
});

router.delete('/:id', (req, res) => {
  const index = produtos.findIndex(p => p.id === parseInt(req.params.id));
  
  if (index === -1) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  
  const produtoDeletado = produtos[index];
  produtos.splice(index, 1);
  
  console.log('🗑️ Produto deletado:', produtoDeletado.nome);
  res.json({ message: 'Produto deletado com sucesso' });
});

module.exports = router;