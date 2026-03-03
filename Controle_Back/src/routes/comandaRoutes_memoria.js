const express = require('express');
const router = express.Router();

let comandas = [];
let nextId = 1;

router.get('/:id', (req, res) => {
  const comanda = comandas.find(c => c.id === parseInt(req.params.id));
  if (!comanda) {
    return res.status(404).json({ error: 'Comanda não encontrada' });
  }
  console.log('✅ Comanda encontrada:', comanda.id);
  res.json(comanda);
});

router.post('/', (req, res) => {
  const { mesa_id } = req.body;
  
  console.log('📥 Abrindo nova comanda para mesa:', mesa_id);
  
  const novaComanda = {
    id: nextId++,
    mesa_id,
    itens: [],
    total: 0,
    status: 'aberta',
    data_abertura: new Date().toISOString(),
  };
  
  comandas.push(novaComanda);
  console.log('✅ Comanda aberta:', novaComanda.id);
  
  res.status(201).json(novaComanda);
});

router.post('/:id/itens', (req, res) => {
  const comanda = comandas.find(c => c.id === parseInt(req.params.id));
  
  if (!comanda) {
    return res.status(404).json({ error: 'Comanda não encontrada' });
  }
  
  const { produto_id, quantidade, preco, observacoes } = req.body;
  
  console.log(`📥 Adicionando item à comanda ${req.params.id}`);
  
  const novoItem = {
    id: comanda.itens.length + 1,
    produto_id,
    quantidade: quantidade || 1,
    preco: parseFloat(preco),
    observacoes: observacoes || '',
    subtotal: quantidade * parseFloat(preco),
  };
  
  comanda.itens.push(novoItem);
  comanda.total = comanda.itens.reduce((acc, item) => acc + item.subtotal, 0);
  
  console.log('✅ Item adicionado. Total da comanda:', comanda.total);
  res.json(comanda);
});

router.post('/:id/pagar', (req, res) => {
  const comanda = comandas.find(c => c.id === parseInt(req.params.id));
  
  if (!comanda) {
    return res.status(404).json({ error: 'Comanda não encontrada' });
  }
  
  console.log(`💳 Fechando comanda ${req.params.id}`);
  
  comanda.status = 'paga';
  comanda.data_pagamento = new Date().toISOString();
  
  console.log('✅ Comanda fechada. Total:', comanda.total);
  res.json(comanda);
});

router.get('/', (req, res) => {
  console.log('📋 Listando comandas:', comandas.length);
  res.json(comandas);
});

module.exports = router;

