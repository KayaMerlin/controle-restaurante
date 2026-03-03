const express = require('express');
const router = express.Router();
const db = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.*, m.numero as mesa_numero 
      FROM comandas c 
      LEFT JOIN mesas m ON c.mesa_id = m.id 
      ORDER BY c.data_criacao DESC
    `);
    console.log('📋 Listando comandas:', result.rows.length);
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Erro ao listar comandas:', error);
    res.status(500).json({ error: 'Erro ao listar comandas' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const comandaResult = await db.query(`
      SELECT c.*, m.numero as mesa_numero 
      FROM comandas c 
      LEFT JOIN mesas m ON c.mesa_id = m.id 
      WHERE c.id = $1
    `, [req.params.id]);
    
    if (comandaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Comanda não encontrada' });
    }
    
    const comanda = comandaResult.rows[0];
    
    const itensResult = await db.query(`
      SELECT ci.*, p.nome as produto_nome 
      FROM comanda_itens ci 
      LEFT JOIN produtos p ON ci.produto_id = p.id 
      WHERE ci.comanda_id = $1
    `, [req.params.id]);
    
    comanda.itens = itensResult.rows;
    
    console.log('✅ Comanda encontrada:', comanda.id);
    res.json(comanda);
  } catch (error) {
    console.error('❌ Erro ao buscar comanda:', error);
    res.status(500).json({ error: 'Erro ao buscar comanda' });
  }
});
router.post('/', async (req, res) => {
  const { mesa_id } = req.body;
  
  try {
    console.log('📥 Abrindo nova comanda para mesa:', mesa_id);
    
    const result = await db.query(
      'INSERT INTO comandas (mesa_id, valor_total, status) VALUES ($1, $2, $3) RETURNING *',
      [mesa_id, 0, 'aberta']
    );
    
    await db.query('UPDATE mesas SET status = $1 WHERE id = $2', ['ocupada', mesa_id]);
    
    console.log('✅ Comanda aberta:', result.rows[0].id);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao abrir comanda:', error);
    res.status(500).json({ error: 'Erro ao abrir comanda' });
  }
});
router.post('/:id/itens', async (req, res) => {
  const { produto_id, quantidade, preco, observacoes } = req.body;
  
  try {
    console.log(`📥 Adicionando item à comanda ${req.params.id}`);
    
    let precoFinal = preco;
    if (!precoFinal) {
      const produtoResult = await db.query('SELECT preco FROM produtos WHERE id = $1', [produto_id]);
      if (produtoResult.rows.length > 0) {
        precoFinal = produtoResult.rows[0].preco;
      }
    }
    
    await db.query(
      'INSERT INTO comanda_itens (comanda_id, produto_id, quantidade, preco_unitario_momento, observacao) VALUES ($1, $2, $3, $4, $5)',
      [req.params.id, produto_id, quantidade || 1, precoFinal, observacoes || '']
    );
    
    const totalResult = await db.query(
      'SELECT SUM(quantidade * preco_unitario_momento) as total FROM comanda_itens WHERE comanda_id = $1',
      [req.params.id]
    );
    
    const novoTotal = totalResult.rows[0].total || 0;
    
    await db.query(
      'UPDATE comandas SET valor_total = $1 WHERE id = $2',
      [novoTotal, req.params.id]
    );
    
    const comandaResult = await db.query('SELECT * FROM comandas WHERE id = $1', [req.params.id]);
    
    console.log('✅ Item adicionado. Total da comanda:', novoTotal);
    res.json(comandaResult.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao adicionar item:', error);
    res.status(500).json({ error: 'Erro ao adicionar item' });
  }
});
router.post('/:id/pagar', async (req, res) => {
  try {
    console.log(`💳 Fechando comanda ${req.params.id}`);
    
    const comandaResult = await db.query('SELECT mesa_id FROM comandas WHERE id = $1', [req.params.id]);
    
    if (comandaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Comanda não encontrada' });
    }
    
    const mesa_id = comandaResult.rows[0].mesa_id;
    
    const result = await db.query(
      'UPDATE comandas SET status = $1, data_fechamento = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['paga', req.params.id]
    );
    
    await db.query('UPDATE mesas SET status = $1 WHERE id = $2', ['livre', mesa_id]);
    
    console.log('✅ Comanda fechada. Total:', result.rows[0].valor_total);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao fechar comanda:', error);
    res.status(500).json({ error: 'Erro ao fechar comanda' });
  }
});
router.post('/:id/pagar-e-limpar', async (req, res) => {
  try {
    console.log(`💳 Fechando comanda ${req.params.id} (pagar e limpar mesa)`);

    const comandaResult = await db.query('SELECT mesa_id FROM comandas WHERE id = $1', [req.params.id]);

    if (comandaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Comanda não encontrada' });
    }

    const mesa_id = comandaResult.rows[0].mesa_id;

    const result = await db.query(
      'UPDATE comandas SET status = $1, data_fechamento = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['paga', req.params.id]
    );

    await db.query('UPDATE mesas SET status = $1 WHERE id = $2', ['livre', mesa_id]);

    console.log('✅ Comanda fechada (pagar e limpar mesa). Total:', result.rows[0].valor_total);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao fechar e limpar comanda:', error);
    res.status(500).json({ error: 'Erro ao fechar e limpar comanda' });
  }
});

module.exports = router;


