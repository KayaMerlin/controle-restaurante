const db = require('../config/db');

exports.relatorioVendas = async (req, res) => {
    try {
        const { data_inicio, data_fim } = req.query;

        let whereClause = '';
        let params = [];
        let paramIndex = 1;

        if (data_inicio && data_fim) {
            whereClause = 'WHERE c.data_fechamento BETWEEN $1 AND $2';
            params = [data_inicio, data_fim];
            paramIndex = 3;
        }

        const vendasQuery = `
            SELECT
                COUNT(*) as total_comandas,
                COALESCE(SUM(c.valor_total), 0) as receita_total,
                AVG(c.valor_total) as ticket_medio
            FROM comandas c
            ${whereClause ? whereClause + ' AND' : 'WHERE'} c.status = 'paga'
        `;

        const vendasResult = await db.query(vendasQuery, params);

        const produtosQuery = `
            SELECT
                p.nome as produto_nome,
                SUM(ci.quantidade) as quantidade_total,
                SUM(ci.quantidade * ci.preco_unitario_momento) as receita_produto,
                COUNT(DISTINCT ci.comanda_id) as comandas_afetadas
            FROM comanda_itens ci
            JOIN produtos p ON ci.produto_id = p.id
            JOIN comandas c ON ci.comanda_id = c.id
            ${whereClause ? whereClause.replace('c.data_fechamento', 'c.data_fechamento') + ' AND' : 'WHERE'} c.status = 'paga'
            GROUP BY p.id, p.nome
            ORDER BY quantidade_total DESC
            LIMIT 10
        `;

        const produtosResult = await db.query(produtosQuery, params);

        const periodoInicio = data_inicio || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const periodoFim = data_fim || new Date().toISOString().split('T')[0];

        const vendasDiariasQuery = `
            SELECT
                DATE(c.data_fechamento) as data,
                COUNT(*) as comandas_dia,
                COALESCE(SUM(c.valor_total), 0) as receita_dia
            FROM comandas c
            WHERE c.data_fechamento BETWEEN $1 AND $2
            AND c.status = 'paga'
            GROUP BY DATE(c.data_fechamento)
            ORDER BY data DESC
        `;

        const vendasDiariasResult = await db.query(vendasDiariasQuery, [periodoInicio, periodoFim]);

        const custosQuery = `
            SELECT COALESCE(SUM(r.quantidade_necessaria * ci.quantidade * 1.5), 0) as custo_estimado
            FROM comanda_itens ci
            JOIN receitas r ON ci.produto_id = r.produto_id
            JOIN comandas c ON ci.comanda_id = c.id
            ${whereClause ? whereClause.replace('c.data_fechamento', 'c.data_fechamento') + ' AND' : 'WHERE'} c.status = 'paga'
        `;

        const custosResult = await db.query(custosQuery, params);
        const custoEstimado = parseFloat(custosResult.rows[0].custo_estimado);
        const receitaTotal = parseFloat(vendasResult.rows[0].receita_total);
        const lucroEstimado = receitaTotal - custoEstimado;

        res.json({
            periodo: {
                inicio: periodoInicio,
                fim: periodoFim
            },
            resumo: {
                total_comandas: parseInt(vendasResult.rows[0].total_comandas),
                receita_total: receitaTotal,
                custo_estimado: custoEstimado,
                lucro_estimado: lucroEstimado,
                margem_lucro: receitaTotal > 0 ? ((lucroEstimado / receitaTotal) * 100).toFixed(2) : 0,
                ticket_medio: parseFloat(vendasResult.rows[0].ticket_medio) || 0
            },
            produtos_mais_vendidos: produtosResult.rows.map(row => ({
                produto: row.produto_nome,
                quantidade: parseInt(row.quantidade_total),
                receita: parseFloat(row.receita_produto),
                comandas: parseInt(row.comandas_afetadas)
            })),
            vendas_por_dia: vendasDiariasResult.rows.map(row => ({
                data: row.data,
                comandas: parseInt(row.comandas_dia),
                receita: parseFloat(row.receita_dia)
            }))
        });

    } catch (error) {
        console.error('Erro ao gerar relatório de vendas:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

exports.relatorioEstoque = async (req, res) => {
    try {
        const estoqueQuery = `
            SELECT
                i.nome as ingrediente_nome,
                i.unidade_medida,
                i.quantidade_atual,
                i.estoque_minimo,
                CASE
                    WHEN i.quantidade_atual <= i.estoque_minimo THEN 'CRÍTICO'
                    WHEN i.quantidade_atual <= i.estoque_minimo * 1.5 THEN 'BAIXO'
                    ELSE 'NORMAL'
                END as status_estoque,
                SUM(COALESCE(ci.quantidade * r.quantidade_necessaria, 0)) as consumo_ultima_semana
            FROM ingredientes i
            LEFT JOIN receitas r ON i.id = r.ingrediente_id
            LEFT JOIN comanda_itens ci ON r.produto_id = ci.produto_id
            LEFT JOIN comandas c ON ci.comanda_id = c.id AND c.data_abertura >= NOW() - INTERVAL '7 days'
            GROUP BY i.id, i.nome, i.unidade_medida, i.quantidade_atual, i.estoque_minimo
            ORDER BY
                CASE
                    WHEN i.quantidade_atual <= i.estoque_minimo THEN 1
                    WHEN i.quantidade_atual <= i.estoque_minimo * 1.5 THEN 2
                    ELSE 3
                END,
                i.quantidade_atual ASC
        `;

        const estoqueResult = await db.query(estoqueQuery);

        res.json({
            ingredientes: estoqueResult.rows.map(row => ({
                nome: row.ingrediente_nome,
                unidade_medida: row.unidade_medida,
                quantidade_atual: parseFloat(row.quantidade_atual),
                estoque_minimo: parseFloat(row.estoque_minimo),
                status: row.status_estoque,
                consumo_semanal: parseFloat(row.consumo_ultima_semana) || 0
            }))
        });

    } catch (error) {
        console.error('Erro ao gerar relatório de estoque:', error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};