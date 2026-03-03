const db = require('../config/db');

exports.criarMesa = async (req, res) => {
    const { numero } = req.body;
    if (!numero) {
        return res.status(400).json({ error: 'O número da mesa é obrigatório.' });
    }
    try {
        const result = await db.query(
            'INSERT INTO mesas (numero) VALUES ($1) RETURNING *',
            [numero]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao criar mesa:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.listarMesas = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT m.*,
                   COALESCE(c.id, null) as comanda_id,
                   c.status as comanda_status,
                   COALESCE(c.valor_total, 0) as valor_total,
                   (SELECT COUNT(*) > 0 FROM comandas WHERE mesa_id = m.id AND status = 'paga') as ja_finalizada
            FROM mesas m
            LEFT JOIN comandas c ON m.id = c.mesa_id AND c.status = 'aberta'
            ORDER BY CAST(SUBSTRING(m.numero FROM 'Mesa ([0-9]+)') AS INTEGER) ASC
        `);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Erro ao listar mesas:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.atualizarStatusMesa = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const statusPermitidos = ['livre', 'ocupada'];
    if (!status || !statusPermitidos.includes(status)) {
        return res.status(400).json({ error: 'Status inválido. Use: livre ou ocupada.' });
    }

    try {
        const result = await db.query(
            'UPDATE mesas SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Mesa não encontrada.' });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao atualizar status da mesa:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.atualizarMesa = async (req, res) => {
    const { id } = req.params;
    const { numero, status } = req.body;

    if (!numero) {
        return res.status(400).json({ error: 'O número da mesa é obrigatório.' });
    }

    const statusPermitidos = ['livre', 'ocupada', 'reservada'];
    if (status && !statusPermitidos.includes(status)) {
        return res.status(400).json({ error: 'Status inválido. Use: livre, ocupada ou reservada.' });
    }

    try {
        const updateFields = [];
        const updateValues = [];
        let paramIndex = 1;

        updateFields.push(`numero = $${paramIndex++}`);
        updateValues.push(numero);

        if (status) {
            updateFields.push(`status = $${paramIndex++}`);
            updateValues.push(status);
        }

        updateValues.push(id);

        const result = await db.query(
            `UPDATE mesas SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
            updateValues
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Mesa não encontrada.' });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erro ao atualizar mesa:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.deletarMesa = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('DELETE FROM mesas WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Mesa não encontrada.' });
        }
        res.status(204).send();
    } catch (error) {
        console.error('Erro ao deletar mesa:', error);
        if (error.code === '23503') {
            return res.status(409).json({ error: 'Não é possível deletar a mesa, pois ela está vinculada a uma comanda.' });
        }
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};