const db = require('../config/db');

exports.listarIngredientes = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM ingredientes ORDER BY nome ASC');
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar ingredientes:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.criarIngrediente = async (req, res) => {
    const { nome, unidade_medida, estoque_minimo } = req.body;

    if (!nome || !unidade_medida) {
        return res.status(400).json({ error: 'Nome e unidade de medida são obrigatórios.' });
    }

    try {
        const result = await db.query(
            'INSERT INTO ingredientes (nome, unidade_medida, estoque_minimo) VALUES ($1, $2, $3) RETURNING *',
            [nome, unidade_medida, estoque_minimo || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao criar ingrediente:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.atualizarIngrediente = async (req, res) => {
    const { id } = req.params;
    const { nome, unidade_medida, quantidade_atual, estoque_minimo } = req.body;

    if (!nome || !unidade_medida) {
        return res.status(400).json({ error: 'Nome e unidade de medida são obrigatórios.' });
    }

    try {
        const result = await db.query(
            'UPDATE ingredientes SET nome = $1, unidade_medida = $2, quantidade_atual = $3, estoque_minimo = $4 WHERE id = $5 RETURNING *',
            [nome, unidade_medida, quantidade_atual || 0, estoque_minimo || 0, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Ingrediente não encontrado.' });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao atualizar ingrediente:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.deletarIngrediente = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM ingredientes WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Ingrediente não encontrado.' });
        }

        res.status(204).send();
    } catch (error) {
        console.error('Erro ao deletar ingrediente:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};