const express = require('express');
const router = express.Router();
const db = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT p.*, c.nome as categoria_nome 
      FROM produtos p 
      LEFT JOIN categorias c ON p.categoria_id = c.id 
      ORDER BY p.nome ASC
    `);
    console.log('📋 Listando produtos:', result.rows.length);
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Erro ao listar produtos:', error);
    res.status(500).json({ error: 'Erro ao listar produtos' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM produtos WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao buscar produto:', error);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});
router.post('/', async (req, res) => {
  const { nome, descricao, preco, categoria_id, disponivel } = req.body;
  
  try {
    console.log('📥 Criando novo produto:', nome);
    
    const result = await db.query(
      'INSERT INTO produtos (nome, descricao, preco, categoria_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [nome, descricao || '', preco, categoria_id || null]
    );
    
    console.log('✅ Produto criado:', result.rows[0].nome);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});
router.put('/:id', async (req, res) => {
  const { nome, descricao, preco, categoria_id } = req.body;
  
  try {
    console.log('📝 Atualizando produto:', req.params.id);
    
    const result = await db.query(
      `UPDATE produtos 
       SET nome = COALESCE($1, nome),
           descricao = COALESCE($2, descricao),
           preco = COALESCE($3, preco),
           categoria_id = COALESCE($4, categoria_id)
       WHERE id = $5 
       RETURNING *`,
      [nome, descricao, preco, categoria_id, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    
    console.log('✅ Produto atualizado:', result.rows[0].nome);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Erro ao atualizar produto:', error);
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query('DELETE FROM produtos WHERE id = $1 RETURNING *', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    
    console.log('🗑️ Produto deletado:', result.rows[0].nome);
    res.json({ message: 'Produto deletado com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar produto:', error);
    res.status(500).json({ error: 'Erro ao deletar produto' });
  }
});

module.exports = router;


