const express = require('express');
const router = express.Router();
const db = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM mesas ORDER BY numero ASC');
    console.log('📋 Listando mesas:', result.rows.length);
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Erro ao listar mesas:', error);
    res.status(500).json({ error: 'Erro ao listar mesas' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM mesas WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mesa não encontrada' });
    }
    console.log('✅ Mesa encontrada:', result.rows[0].numero);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao buscar mesa:', error);
    res.status(500).json({ error: 'Erro ao buscar mesa' });
  }
});
router.post('/', async (req, res) => {
  const { numero, capacidade, posicao_x, posicao_y } = req.body;
  
  try {
    console.log('📥 Criando nova mesa:', numero);
    
    const result = await db.query(
      'INSERT INTO mesas (numero, status) VALUES ($1, $2) RETURNING *',
      [numero || `Mesa ${Date.now()}`, 'livre']
    );
    
    console.log('✅ Mesa criada:', result.rows[0].numero);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao criar mesa:', error);
    res.status(500).json({ error: 'Erro ao criar mesa' });
  }
});
router.put('/:id', async (req, res) => {
  const { numero, status } = req.body;
  
  try {
    console.log('📝 Atualizando mesa:', req.params.id);
    
    const result = await db.query(
      'UPDATE mesas SET numero = COALESCE($1, numero), status = COALESCE($2, status) WHERE id = $3 RETURNING *',
      [numero, status, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mesa não encontrada' });
    }
    
    console.log('✅ Mesa atualizada:', result.rows[0].numero);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao atualizar mesa:', error);
    res.status(500).json({ error: 'Erro ao atualizar mesa' });
  }
});
router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  
  try {
    console.log(`📝 Atualizando status da mesa ${req.params.id}: ${status}`);
    
    const result = await db.query(
      'UPDATE mesas SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mesa não encontrada' });
    }
    
    console.log('✅ Status atualizado');
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao atualizar status:', error);
    res.status(500).json({ error: 'Erro ao atualizar status' });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query('DELETE FROM mesas WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mesa não encontrada' });
    }
    
    console.log('🗑️ Mesa deletada:', result.rows[0].numero);
    res.json({ message: 'Mesa deletada com sucesso', mesa: result.rows[0] });
  } catch (error) {
    console.error('❌ Erro ao deletar mesa:', error);
    res.status(500).json({ error: 'Erro ao deletar mesa' });
  }
});

// GET /mesas/:id/comanda-ativa - Buscar comanda ativa da mesa (com itens)
router.get('/:id/comanda-ativa', async (req, res) => {
  try {
    console.log('📋 Buscando comanda ativa da mesa:', req.params.id);
    
    const result = await db.query(`
      SELECT c.*, m.numero as mesa_numero
      FROM comandas c
      LEFT JOIN mesas m ON c.mesa_id = m.id
      WHERE c.mesa_id = $1 AND c.status = $2
      ORDER BY c.data_criacao DESC
      LIMIT 1
    `, [req.params.id, 'aberta']);
    
    if (result.rows.length === 0) {
      return res.json(null);
    }
    
    const comanda = result.rows[0];
    
    const itensResult = await db.query(`
      SELECT ci.*, p.nome as produto_nome 
      FROM comanda_itens ci 
      LEFT JOIN produtos p ON ci.produto_id = p.id 
      WHERE ci.comanda_id = $1
    `, [comanda.id]);
    
    comanda.itens = itensResult.rows;
    
    res.json(comanda);
  } catch (error) {
    console.error('❌ Erro ao buscar comanda ativa:', error);
    res.status(500).json({ error: 'Erro ao buscar comanda ativa' });
  }
});

module.exports = router;


