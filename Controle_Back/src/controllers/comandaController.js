const db = require('../config/db');

exports.abrirComanda = async (req, res) => {
    const { mesa_id } = req.body;
    if (!mesa_id) {
        return res.status(400).json({ error: 'O ID da mesa é obrigatório.' });
    }

    try {
        await db.query('BEGIN');

        const mesa = await db.query('SELECT status FROM mesas WHERE id = $1', [mesa_id]);
        if (mesa.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Mesa não encontrada.' });
        }

        const comandaAtiva = await db.query('SELECT id FROM comandas WHERE mesa_id = $1 AND status = $2', [mesa_id, 'aberta']);
        if (comandaAtiva.rows.length > 0) {
            await db.query('ROLLBACK');
            return res.status(409).json({ error: 'A mesa já tem uma comanda ativa.' });
        }

        const novaComanda = await db.query(
            'INSERT INTO comandas (mesa_id, status) VALUES ($1, $2) RETURNING *',
            [mesa_id, 'aberta']
        );

        await db.query('UPDATE mesas SET status = $1 WHERE id = $2', ['ocupada', mesa_id]);

        await db.query('COMMIT');
        res.status(201).json(novaComanda.rows[0]);
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Erro ao abrir comanda:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.adicionarItem = async (req, res) => {
    const { id } = req.params;
    const { produto_id, quantidade, observacao } = req.body;

    if (!produto_id || !quantidade || quantidade <= 0) {
        return res.status(400).json({ error: 'Produto e quantidade são obrigatórios.' });
    }

    try {
        await db.query('BEGIN');

        const produto = await db.query('SELECT preco FROM produtos WHERE id = $1', [produto_id]);
        if (produto.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }
        const precoUnitario = produto.rows[0].preco;

        const receita = await db.query('SELECT ingrediente_id, quantidade_necessaria FROM receitas WHERE produto_id = $1', [produto_id]);

        if (receita.rows.length > 0) {
            for (const item of receita.rows) {
                const qtdNecessaria = item.quantidade_necessaria * quantidade;

                const estoqueAtual = await db.query('SELECT quantidade_atual FROM ingredientes WHERE id = $1 FOR UPDATE', [item.ingrediente_id]);

                if (estoqueAtual.rows[0].quantidade_atual < qtdNecessaria) {
                    await db.query('ROLLBACK');
                    return res.status(409).json({ error: `Estoque insuficiente para o ingrediente ID ${item.ingrediente_id}.` });
                }

                await db.query('UPDATE ingredientes SET quantidade_atual = quantidade_atual - $1 WHERE id = $2', [qtdNecessaria, item.ingrediente_id]);
            }
        }

        const novoItem = await db.query(
            'INSERT INTO comanda_itens (comanda_id, produto_id, quantidade, preco_unitario_momento, observacao) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id, produto_id, quantidade, precoUnitario, observacao]
        );

        await db.query(
            'UPDATE comandas SET valor_total = valor_total + $1 WHERE id = $2',
            [(precoUnitario * quantidade), id]
        );

        await db.query('COMMIT');

        const itemCompleto = await db.query(
            `SELECT ci.*, p.nome AS nome_produto, c.mesa_id, m.numero AS numero_mesa
             FROM comanda_itens ci
             JOIN produtos p ON ci.produto_id = p.id
             JOIN comandas c ON ci.comanda_id = c.id
             JOIN mesas m ON c.mesa_id = m.id
             WHERE ci.id = $1`,
            [novoItem.rows[0].id]
        );

        const io = req.app.get('io');
        io.to(`table-${itemCompleto.rows[0].mesa_id}`).emit('new-order-item', {
            type: 'new_item',
            tableId: itemCompleto.rows[0].mesa_id,
            tableNumber: itemCompleto.rows[0].numero_mesa,
            item: {
                id: itemCompleto.rows[0].id,
                productName: itemCompleto.rows[0].nome_produto,
                quantity: itemCompleto.rows[0].quantidade,
                observation: itemCompleto.rows[0].observacao,
                price: parseFloat(itemCompleto.rows[0].preco_unitario_momento)
            },
            timestamp: new Date()
        });

        io.emit('order-update', {
            type: 'item_added',
            tableId: itemCompleto.rows[0].mesa_id,
            tableNumber: itemCompleto.rows[0].numero_mesa,
            message: `Novo item adicionado à Mesa ${itemCompleto.rows[0].numero_mesa}`
        });

        res.status(201).json(novoItem.rows[0]);
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Erro ao adicionar item à comanda:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.detalharComanda = async (req, res) => {
    const { id } = req.params;
    const comandaId = parseInt(id, 10);
    if (isNaN(comandaId)) {
        return res.status(400).json({ error: 'ID da comanda deve ser um número válido.' });
    }
    try {
        const comandaResult = await db.query(
            'SELECT c.*, m.numero AS numero_mesa FROM comandas c JOIN mesas m ON c.mesa_id = m.id WHERE c.id = $1',
            [comandaId]
        );
        if (comandaResult.rows.length === 0) {
            return res.status(404).json({ error: 'Comanda não encontrada.' });
        }

        const itensResult = await db.query(
            'SELECT ci.*, p.nome AS nome_produto FROM comanda_itens ci JOIN produtos p ON ci.produto_id = p.id WHERE ci.comanda_id = $1 ORDER BY ci.id ASC',
            [comandaId]
        );

        const comandaCompleta = {
            ...comandaResult.rows[0],
            itens: itensResult.rows
        };

        res.status(200).json(comandaCompleta);
    } catch (error) {
        console.error('Erro ao detalhar comanda:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.fecharComanda = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('BEGIN');

        const comanda = await db.query('SELECT mesa_id, status FROM comandas WHERE id = $1', [id]);
        if (comanda.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Comanda não encontrada.' });
        }
        if (comanda.rows[0].status !== 'aberta') {
            await db.query('ROLLBACK');
            return res.status(409).json({ error: 'Esta comanda não está aberta.' });
        }
        const { mesa_id } = comanda.rows[0];

        const comandaFechada = await db.query(
            "UPDATE comandas SET status = 'paga', data_fechamento = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *",
            [id]
        );

        await db.query("UPDATE mesas SET status = 'livre' WHERE id = $1", [mesa_id]);

        await db.query('COMMIT');
        res.status(200).json(comandaFechada.rows[0]);
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Erro ao fechar comanda:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.getComandaAtivaPorMesa = async (req, res) => {
    const { mesaId } = req.params;
    try {
        const result = await db.query(
            "SELECT * FROM comandas WHERE mesa_id = $1 AND status = 'aberta'",
            [mesaId]
        );
        if (result.rowCount === 0) {
            return res.status(200).json(null);
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao buscar comanda ativa por mesa:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};