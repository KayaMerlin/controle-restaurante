import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMesas, updateMesaStatus } from '../services/mesaService';
import { getRelatorioVendas } from '../services/relatorioService';
import { abrirComanda } from '../services/comandaService';
import { Card, CardHeader, CardBody, Container, Row, Col } from "reactstrap";
import Header from "components/Headers/Header.js";

const Index = () => {
  const [mesas, setMesas] = useState([]);
  const [metricas, setMetricas] = useState({
    receita_total: 0,
    total_comandas: 0,
    mesas_ocupadas: 0,
    mesas_livres: 0
  });

  const fetchData = async () => {
    try {
      // Buscar mesas
      const mesasResponse = await getMesas();
      const mesasData = mesasResponse.data;
      setMesas(mesasData);

      // Calcular métricas das mesas
      const mesasOcupadas = mesasData.filter(m => m.status === 'ocupada').length;
      const mesasLivres = mesasData.filter(m => m.status === 'livre').length;

      // Buscar relatório de vendas
      const relatorioResponse = await getRelatorioVendas();
      const relatorioData = relatorioResponse.data;

      setMetricas({
        receita_total: relatorioData.resumo.receita_total || 0,
        total_comandas: relatorioData.resumo.total_comandas || 0,
        mesas_ocupadas: mesasOcupadas,
        mesas_livres: mesasLivres
      });
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  useEffect(() => {
    fetchData();
    // Atualizar a cada 30 segundos
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'livre': return 'success'; // Verde
      case 'ocupada': return 'danger'; // Vermelho
      case 'reservada': return 'warning'; // Amarelo
      default: return 'secondary';
    }
  };

  const handleMesaClick = async (mesa) => {
    if (mesa.status === 'livre') {
      // Abrir comanda para mesa livre
      try {
        const response = await abrirComanda(mesa.id);
        // Redirecionar para os detalhes da comanda recém-criada
        window.location.href = `/admin/mesas/${response.data.id}`;
      } catch (error) {
        console.error('Erro ao abrir comanda:', error);
        alert('Erro ao abrir comanda para esta mesa.');
      }
    } else if (mesa.status === 'reservada') {
      // Alterar status de reservada para ocupada
      if (window.confirm(`Deseja ocupar a ${mesa.numero}?`)) {
        try {
          await updateMesaStatus(mesa.id, 'ocupada');
          fetchData(); // Recarregar dados
        } catch (error) {
          console.error('Erro ao alterar status da mesa:', error);
        }
      }
    } else if (mesa.status === 'ocupada') {
      if (mesa.comanda_id) {
        // Redirecionar para detalhes da comanda se existir
        window.location.href = `/admin/mesas/${mesa.comanda_id}`;
      } else {
        // Mesa ocupada sem comanda - abrir nova comanda diretamente
        try {
          const response = await abrirComanda(mesa.id);
          window.location.href = `/admin/mesas/${response.data.id}`;
        } catch (error) {
          console.error('Erro ao abrir comanda:', error);
          alert('Erro ao abrir comanda para esta mesa.');
        }
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        {/* Cards de Métricas */}
        <Row className="mb-4">
          <Col lg="6" xl="3">
            <Card className="card-stats mb-4 mb-xl-0">
              <CardBody>
                <Row>
                  <div className="col">
                    <Card className="bg-gradient-red text-white">
                      <CardBody>
                        <Row>
                          <Col>
                            <h5 className="card-title text-uppercase text-muted mb-0 text-white">
                              Receita Hoje
                            </h5>
                            <span className="h2 font-weight-bold mb-0 text-white">
                              {formatCurrency(metricas.receita_total)}
                            </span>
                          </Col>
                          <Col className="col-auto">
                            <div className="icon icon-shape bg-white text-danger shadow">
                              <i className="fas fa-chart-bar" />
                            </div>
                          </Col>
                        </Row>
                      </CardBody>
                    </Card>
                  </div>
                </Row>
              </CardBody>
            </Card>
          </Col>
          <Col lg="6" xl="3">
            <Card className="card-stats mb-4 mb-xl-0">
              <CardBody>
                <Row>
                  <div className="col">
                    <Card className="bg-gradient-orange text-white">
                      <CardBody>
                        <Row>
                          <Col>
                            <h5 className="card-title text-uppercase text-muted mb-0 text-white">
                              Comandas Hoje
                            </h5>
                            <span className="h2 font-weight-bold mb-0 text-white">
                              {metricas.total_comandas}
                            </span>
                          </Col>
                          <Col className="col-auto">
                            <div className="icon icon-shape bg-white text-orange shadow">
                              <i className="fas fa-users" />
                            </div>
                          </Col>
                        </Row>
                      </CardBody>
                    </Card>
                  </div>
                </Row>
              </CardBody>
            </Card>
          </Col>
          <Col lg="6" xl="3">
            <Card className="card-stats mb-4 mb-xl-0">
              <CardBody>
                <Row>
                  <div className="col">
                    <Card className="bg-gradient-green text-white">
                      <CardBody>
                        <Row>
                          <Col>
                            <h5 className="card-title text-uppercase text-muted mb-0 text-white">
                              Mesas Ocupadas
                            </h5>
                            <span className="h2 font-weight-bold mb-0 text-white">
                              {metricas.mesas_ocupadas}
                            </span>
                          </Col>
                          <Col className="col-auto">
                            <div className="icon icon-shape bg-white text-green shadow">
                              <i className="fas fa-utensils" />
                            </div>
                          </Col>
                        </Row>
                      </CardBody>
                    </Card>
                  </div>
                </Row>
              </CardBody>
            </Card>
          </Col>
          <Col lg="6" xl="3">
            <Card className="card-stats mb-4 mb-xl-0">
              <CardBody>
                <Row>
                  <div className="col">
                    <Card className="bg-gradient-info text-white">
                      <CardBody>
                        <Row>
                          <Col>
                            <h5 className="card-title text-uppercase text-muted mb-0 text-white">
                              Taxa de Ocupação
                            </h5>
                            <span className="h2 font-weight-bold mb-0 text-white">
                              {mesas.length > 0 ? Math.round((metricas.mesas_ocupadas / mesas.length) * 100) : 0}%
                            </span>
                          </Col>
                          <Col className="col-auto">
                            <div className="icon icon-shape bg-white text-info shadow">
                              <i className="fas fa-percent" />
                            </div>
                          </Col>
                        </Row>
                      </CardBody>
                    </Card>
                  </div>
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Mapa de Mesas */}
        <Row>
          <Col className="mb-5 mb-xl-0" xl="12">
            <Card className="shadow">
              <CardHeader className="border-0">
                <h3 className="mb-0">Mapa de Mesas</h3>
              </CardHeader>
              <CardBody>
                <Row>
                  {mesas.map(mesa => (
                    <Col key={mesa.id} lg="2" md="3" sm="4" xs="6" className="mb-4">
                      <Link to={`/admin/mesas/${mesa.id}`} style={{ textDecoration: 'none' }}>
                        <Card
                          className={`text-center card-lift--hover shadow border-${getStatusColor(mesa.status)}`}
                          style={{ cursor: 'pointer', borderTopWidth: '4px' }}
                        >
                        <CardBody>
                          <h5 className="text-uppercase text-muted mb-0">{mesa.numero}</h5>
                          <span className={`h2 font-weight-bold mb-0 text-${getStatusColor(mesa.status)}`}>
                            {mesa.status.toUpperCase()}
                          </span>
                          {mesa.status === 'ocupada' && mesa.comanda_id && (
                            <div className="mt-2">
                              <small className="text-muted">
                                {formatCurrency(mesa.valor_total || 0)}
                              </small>
                            </div>
                          )}
                          {mesa.status === 'livre' && (
                            <div className="mt-2">
                              <small className="text-muted">Clique para abrir comanda</small>
                            </div>
                          )}
                          {mesa.status === 'reservada' && (
                            <div className="mt-2">
                              <small className="text-muted">Clique para ocupar</small>
                            </div>
                          )}
                              {mesa.status === 'ocupada' && !mesa.comanda_id && (
                                <div className="mt-2">
                                  <small className="text-muted">Clique para abrir comanda</small>
                                </div>
                              )}
                              {mesa.status === 'livre' && mesa.ja_finalizada && (
                                <div className="mt-2">
                                  <small className="text-muted">Mesa finalizada</small>
                                </div>
                              )}
                        </CardBody>
                        </Card>
                      </Link>
                    </Col>
                  ))}
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Index;