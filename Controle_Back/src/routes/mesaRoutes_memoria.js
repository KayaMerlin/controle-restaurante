const express = require('express');
const router = express.Router();

let mesas = [
  { id: 1, numero: '1', capacidade: 4, status: 'livre', posicao_x: 50, posicao_y: 50 },
  { id: 2, numero: '2', capacidade: 2, status: 'livre', posicao_x: 150, posicao_y: 50 },
  { id: 3, numero: '3', capacidade: 6, status: 'livre', posicao_x: 50, posicao_y: 150 },
];
let nextId = 4;

router.get('/', (req, res) => {
  console.log('📋 Listando mesas:', mesas.length);
  res.json(mesas);
});

router.get('/:id', (req, res) => {
  const mesa = mesas.find(m => m.id === parseInt(req.params.id));
  if (!mesa) {
    console.log('❌ Mesa não encontrada:', req.params.id);
    return res.status(404).json({ error: 'Mesa não encontrada' });
  }
  console.log('✅ Mesa encontrada:', mesa.numero);
  res.json(mesa);
});

router.post('/', (req, res) => {
  const { numero, capacidade, posicao_x, posicao_y } = req.body;
  
  console.log('📥 Criando nova mesa:', { numero, capacidade });
  
  const novaMesa = {
    id: nextId++,
    numero: numero || nextId.toString(),
    capacidade: capacidade || 4,
    status: 'livre',
    posicao_x: posicao_x || 0,
    posicao_y: posicao_y || 0,
  };
  
  mesas.push(novaMesa);
  console.log('✅ Mesa criada:', novaMesa.numero);
  
  res.status(201).json(novaMesa);
});

router.put('/:id', (req, res) => {
  const index = mesas.findIndex(m => m.id === parseInt(req.params.id));
  
  if (index === -1) {
    console.log('❌ Mesa não encontrada para atualizar:', req.params.id);
    return res.status(404).json({ error: 'Mesa não encontrada' });
  }
  
  console.log('📝 Atualizando mesa:', req.params.id);
  
  mesas[index] = {
    ...mesas[index],
    ...req.body,
    id: mesas[index].id,
  };
  
  console.log('✅ Mesa atualizada:', mesas[index].numero);
  res.json(mesas[index]);
});

router.put('/:id/status', (req, res) => {
  const index = mesas.findIndex(m => m.id === parseInt(req.params.id));
  
  if (index === -1) {
    console.log('❌ Mesa não encontrada para atualizar status:', req.params.id);
    return res.status(404).json({ error: 'Mesa não encontrada' });
  }
  
  const { status } = req.body;
  console.log(`📝 Atualizando status da mesa ${mesas[index].numero}: ${status}`);
  
  mesas[index].status = status;
  
  console.log('✅ Status atualizado');
  res.json(mesas[index]);
});

router.delete('/:id', (req, res) => {
  const index = mesas.findIndex(m => m.id === parseInt(req.params.id));
  
  if (index === -1) {
    console.log('❌ Mesa não encontrada para deletar:', req.params.id);
    return res.status(404).json({ error: 'Mesa não encontrada' });
  }
  
  const mesaDeletada = mesas[index];
  mesas.splice(index, 1);
  
  console.log('🗑️ Mesa deletada:', mesaDeletada.numero);
  res.json({ message: 'Mesa deletada com sucesso', mesa: mesaDeletada });
});

router.get('/:id/comanda-ativa', (req, res) => {
  console.log('📋 Buscando comanda ativa da mesa:', req.params.id);
  res.json(null);
});

module.exports = router;

