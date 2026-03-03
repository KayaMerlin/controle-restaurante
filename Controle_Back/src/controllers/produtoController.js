const db = require('../config/db');

exports.listarProdutos = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM produtos ORDER BY nome ASC');
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.criarProduto = async (req, res) => {
    const { nome, descricao, preco, categoria_id, receita } = req.body;

    if (!nome || !preco || !categoria_id) {
        return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    }

    const client = await db.pool.connect();

    try {
        await client.query('BEGIN');

        const produtoResult = await client.query(
            'INSERT INTO produtos (nome, descricao, preco, categoria_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [nome, descricao, preco, categoria_id]
        );

        const produto = produtoResult.rows[0];

        if (receita && receita.length > 0) {
            for (const item of receita) {
                await client.query(
                    'INSERT INTO receitas (produto_id, ingrediente_id, quantidade_necessaria) VALUES ($1, $2, $3)',
                    [produto.id, item.ingrediente_id, item.quantidade_necessaria]
                );
            }
        }

        await client.query('COMMIT');

        const produtoCompleto = await client.query(
            `SELECT p.*, c.nome as categoria_nome,
                    json_agg(
                        json_build_object(
                            'ingrediente_id', r.ingrediente_id,
                            'quantidade_necessaria', r.quantidade_necessaria,
                            'ingrediente_nome', i.nome
                        )
                    ) as receita
             FROM produtos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             LEFT JOIN receitas r ON p.id = r.produto_id
             LEFT JOIN ingredientes i ON r.ingrediente_id = i.id
             WHERE p.id = $1
             GROUP BY p.id, c.nome`,
            [produto.id]
        );

        res.status(201).json(produtoCompleto.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Erro ao criar produto:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    } finally {
        client.release();
    }
};

exports.atualizarProduto = async (req, res) => {
    const { id } = req.params;
    const { nome, descricao, preco, categoria_id } = req.body;

    if (!nome || !preco || !categoria_id) {
        return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    }

    try {
        const result = await db.query(
            'UPDATE produtos SET nome = $1, descricao = $2, preco = $3, categoria_id = $4 WHERE id = $5 RETURNING *',
            [nome, descricao, preco, categoria_id, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao atualizar produto:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
};

exports.deletarProduto = async (req, res) => {
    const { id } = req.params;

    const client = await db.pool.connect();

    try {
        await client.query('BEGIN');

        await client.query('DELETE FROM receitas WHERE produto_id = $1', [id]);

        const result = await client.query('DELETE FROM produtos WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }

        await client.query('COMMIT');
        res.status(204).send();
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Erro ao deletar produto:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    } finally {
        client.release();
    }
};