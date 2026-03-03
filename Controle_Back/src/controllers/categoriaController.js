const db = require('../config/db');

exports.listarCategorias = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM categorias ORDER BY nome ASC');
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar categorias:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.criarCategoria = async (req, res) => {
    const { nome } = req.body;

    if (!nome) {
        return res.status(400).json({ error: 'O nome da categoria é obrigatório.' });
    }

    try {
        const result = await db.query(
            'INSERT INTO categorias (nome) VALUES ($1) RETURNING *',
            [nome]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao criar categoria:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.atualizarCategoria = async (req, res) => {
    const { id } = req.params;
    const { nome } = req.body;

    if (!nome) {
        return res.status(400).json({ error: 'O nome da categoria é obrigatório.' });
    }

    try {
        const result = await db.query(
            'UPDATE categorias SET nome = $1 WHERE id = $2 RETURNING *',
            [nome, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Categoria não encontrada.' });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao atualizar categoria:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.deletarCategoria = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM categorias WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Categoria não encontrada.' });
        }

        res.status(204).send();
    } catch (error) {
        console.error('Erro ao deletar categoria:', error);
        if (error.code === '23503') {
            return res.status(409).json({ error: 'Não é possível deletar a categoria, pois ela está vinculada a produtos.' });
        }
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};