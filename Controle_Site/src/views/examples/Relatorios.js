// src/views/examples/Relatorios.js
import React, { useState, useEffect, useCallback } from 'react';
import {
    Card,
    CardHeader,
    CardBody,
    Container,
    Row,
    Col,
    Table,
    Button,
    Form,
    FormGroup,
    Label,
    Input,
    Badge,
    Progress
} from "reactstrap";
import Header from "components/Headers/Header.js";
import { getRelatorioVendas, getRelatorioEstoque } from '../../services/relatorioService';

const Relatorios = () => {
    const [relatorioVendas, setRelatorioVendas] = useState(null);
    const [relatorioEstoque, setRelatorioEstoque] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filtros, setFiltros] = useState({
        dataInicio: '',
        dataFim: ''
    });

    const carregarRelatorios = useCallback(async () => {
        setLoading(true);
        try {
            const [vendasResponse, estoqueResponse] = await Promise.all([
                getRelatorioVendas(filtros),
                getRelatorioEstoque()
            ]);

            setRelatorioVendas(vendasResponse.data);
            setRelatorioEstoque(estoqueResponse.data);
        } catch (error) {
            console.error('Erro ao carregar relatórios:', error);
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => {
        carregarRelatorios();
    }, [carregarRelatorios]);

    const handleFiltroChange = (e) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'CRÍTICO':
                return <Badge color="danger">{status}</Badge>;
            case 'BAIXO':
                return <Badge color="warning">{status}</Badge>;
            default:
                return <Badge color="success">{status}</Badge>;
        }
    };

    return (
        <>
            <Header />
            <Container className="mt--7" fluid>
                {/* Filtros */}
                <Row className="mb-4">
                    <Col>
                        <Card>
                            <CardHeader>
                                <h3 className="mb-0">Filtros de Relatório</h3>
                            </CardHeader>
                            <CardBody>
                                <Form inline>
                                    <FormGroup className="mr-3">
                                        <Label for="dataInicio" className="mr-2">Data Inicial:</Label>
                                        <Input
                                            type="date"
                                            name="dataInicio"
                                            id="dataInicio"
                                            value={filtros.dataInicio}
                                            onChange={handleFiltroChange}
                                        />
                                    </FormGroup>
                                    <FormGroup className="mr-3">
                                        <Label for="dataFim" className="mr-2">Data Final:</Label>
                                        <Input
                                            type="date"
                                            name="dataFim"
                                            id="dataFim"
                                            value={filtros.dataFim}
                                            onChange={handleFiltroChange}
                                        />
                                    </FormGroup>
                                    <Button
                                        color="primary"
                                        onClick={carregarRelatorios}
                                        disabled={loading}
                                    >
                                        {loading ? 'Carregando...' : 'Aplicar Filtros'}
                                    </Button>
                                </Form>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Resumo de Vendas */}
                {relatorioVendas && (
                    <Row className="mb-4">
                        <Col xl="12">
                            <Card>
                                <CardHeader>
                                    <h3 className="mb-0">Resumo de Vendas</h3>
                                    <p className="text-muted mb-0">
                                        Período: {relatorioVendas.periodo.inicio} até {relatorioVendas.periodo.fim}
                                    </p>
                                </CardHeader>
                                <CardBody>
                                    <Row>
                                        <Col md="3">
                                            <Card className="bg-primary text-white">
                                                <CardBody>
                                                    <h4>{relatorioVendas.resumo.total_comandas}</h4>
                                                    <p className="mb-0">Total de Comandas</p>
                                                </CardBody>
                                            </Card>
                                        </Col>
                                        <Col md="3">
                                            <Card className="bg-success text-white">
                                                <CardBody>
                                                    <h4>{formatCurrency(relatorioVendas.resumo.receita_total)}</h4>
                                                    <p className="mb-0">Receita Total</p>
                                                </CardBody>
                                            </Card>
                                        </Col>
                                        <Col md="3">
                                            <Card className="bg-info text-white">
                                                <CardBody>
                                                    <h4>{formatCurrency(relatorioVendas.resumo.ticket_medio)}</h4>
                                                    <p className="mb-0">Ticket Médio</p>
                                                </CardBody>
                                            </Card>
                                        </Col>
                                        <Col md="3">
                                            <Card className="bg-warning text-white">
                                                <CardBody>
                                                    <h4>{relatorioVendas.resumo.margem_lucro}%</h4>
                                                    <p className="mb-0">Margem de Lucro</p>
                                                </CardBody>
                                            </Card>
                                        </Col>
                                    </Row>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                )}

                <Row>
                    {/* Produtos Mais Vendidos */}
                    {relatorioVendas && (
                        <Col xl="8" className="mb-4">
                            <Card>
                                <CardHeader>
                                    <h3 className="mb-0">Produtos Mais Vendidos</h3>
                                </CardHeader>
                                <CardBody>
                                    <Table responsive>
                                        <thead>
                                            <tr>
                                                <th>Produto</th>
                                                <th>Quantidade</th>
                                                <th>Receita</th>
                                                <th>Comandas</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {relatorioVendas.produtos_mais_vendidos.map((produto, index) => (
                                                <tr key={index}>
                                                    <td>{produto.produto}</td>
                                                    <td>{produto.quantidade}</td>
                                                    <td>{formatCurrency(produto.receita)}</td>
                                                    <td>{produto.comandas}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </CardBody>
                            </Card>
                        </Col>
                    )}

                    {/* Relatório de Estoque */}
                    {relatorioEstoque && (
                        <Col xl="4" className="mb-4">
                            <Card>
                                <CardHeader>
                                    <h3 className="mb-0">Status do Estoque</h3>
                                </CardHeader>
                                <CardBody style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                    {relatorioEstoque.ingredientes.map((ingrediente, index) => (
                                        <div key={index} className="mb-3">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <span className="font-weight-bold">{ingrediente.nome}</span>
                                                {getStatusBadge(ingrediente.status)}
                                            </div>
                                            <div className="text-sm text-muted mb-1">
                                                {ingrediente.quantidade_atual} {ingrediente.unidade_medida} /
                                                Mín: {ingrediente.estoque_minimo} {ingrediente.unidade_medida}
                                            </div>
                                            <Progress
                                                value={(ingrediente.quantidade_atual / (ingrediente.estoque_minimo * 2)) * 100}
                                                color={
                                                    ingrediente.status === 'CRÍTICO' ? 'danger' :
                                                    ingrediente.status === 'BAIXO' ? 'warning' : 'success'
                                                }
                                                style={{ height: '6px' }}
                                            />
                                        </div>
                                    ))}
                                </CardBody>
                            </Card>
                        </Col>
                    )}
                </Row>

                {/* Vendas por Dia */}
                {relatorioVendas && relatorioVendas.vendas_por_dia.length > 0 && (
                    <Row>
                        <Col xl="12">
                            <Card>
                                <CardHeader>
                                    <h3 className="mb-0">Vendas por Dia</h3>
                                </CardHeader>
                                <CardBody>
                                    <Table responsive>
                                        <thead>
                                            <tr>
                                                <th>Data</th>
                                                <th>Comandas</th>
                                                <th>Receita</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {relatorioVendas.vendas_por_dia.map((dia, index) => (
                                                <tr key={index}>
                                                    <td>{new Date(dia.data).toLocaleDateString('pt-BR')}</td>
                                                    <td>{dia.comandas}</td>
                                                    <td>{formatCurrency(dia.receita)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                )}
            </Container>
        </>
    );
};

export default Relatorios;