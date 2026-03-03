import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adicionarItem, fecharComanda } from '../../services/comandaService';
import { getProdutos } from '../../services/produtoService';
import { getComandaAtiva } from '../../services/mesaService';
import { imprimirComanda } from '../../utils/printComanda';
import { Card, CardHeader, Container, Row, Col, Table, Button, Modal, ModalHeader, ModalBody, Form, FormGroup, Label, Input, ModalFooter, Badge } from "reactstrap";
import Header from "components/Headers/Header.js";

const DetalheMesa = () => {
  const { id } = useParams(); // ID da mesa
  const [comanda, setComanda] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [novoItem, setNovoItem] = useState({ produto_id: '', quantidade: 1, observacao: '' });

  const fetchData = useCallback(async () => {
    try {
      // Buscar produtos para o dropdown
      const produtosResponse = await getProdutos();
      setProdutos(produtosResponse.data);

      // Buscar comanda ATIVA da mesa
      if (id) {
        try {
          const comandaResponse = await getComandaAtiva(id);
          setComanda(comandaResponse.data || null);
        } catch (error) {
          console.error("Erro ao buscar comanda ativa da mesa:", error);
          setComanda(null);
        }
      }
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleModal = () => setModalOpen(!modalOpen);

  const handleAddItem = () => {
    setNovoItem({ produto_id: '', quantidade: 1, observacao: '' });
    toggleModal();
  };

  const handleSubmitItem = async (e) => {
    e.preventDefault();
    try {
      await adicionarItem(comanda.id, novoItem);
      toggleModal();
      fetchData(); // Recarregar dados
    } catch (error) {
      console.error("Erro ao adicionar item:", error);
      alert("Erro ao adicionar item. Verifique os dados.");
    }
  };

  const handleFecharComanda = async () => {
    if (window.confirm("Tem certeza que deseja fechar esta comanda?")) {
      try {
        await fecharComanda(comanda.id);
        alert("Comanda fechada com sucesso!");
        window.location.href = '/admin/index'; // Voltar para o mapa de mesas
      } catch (error) {
        console.error("Erro ao fechar comanda:", error);
        alert("Erro ao fechar comanda.");
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'aberta': return 'success';
      case 'paga': return 'primary';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <Container className="mt--7">
          <div className="text-center">Carregando...</div>
        </Container>
      </>
    );
  }

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <Col className="mb-5 mb-xl-0" xl="12">
            <Card className="shadow">
              <CardHeader className="border-0">
                <Row className="align-items-center">
                  <Col xs="8">
                    <h3 className="mb-0">
                      Mesa {comanda?.mesa_numero || comanda?.numero_mesa || id || 'N/A'}
                      {comanda && (
                        <Badge color={getStatusColor(comanda.status)} className="ml-3">
                          {comanda.status.toUpperCase()}
                        </Badge>
                      )}
                    </h3>
                  </Col>
                  <Col xs="4" className="text-right">
                    <Link to="/admin/index">
                      <Button color="secondary" size="sm">
                        <i className="fas fa-arrow-left"></i> Voltar
                      </Button>
                    </Link>
                  </Col>
                </Row>
              </CardHeader>

              {!comanda ? (
                <div className="text-center p-4">
                  <h4>Esta mesa não possui uma comanda ativa.</h4>
                  <p>A comanda pode ter sido fechada ou a mesa pode estar livre.</p>
                </div>
              ) : (
                <>
                  <div className="px-4 pb-3">
                    <Row>
                      <Col md="6">
                        <strong>ID da Comanda:</strong> {comanda.id}
                      </Col>
                      <Col md="6" className="text-right">
                        <strong>Valor Total: R$ {parseFloat(comanda.valor_total || 0).toFixed(2)}</strong>
                      </Col>
                    </Row>
                  </div>

                  <Table className="align-items-center table-flush" responsive>
                    <thead className="thead-light">
                      <tr>
                        <th scope="col">Produto</th>
                        <th scope="col">Quantidade</th>
                        <th scope="col">Preço Unitário</th>
                        <th scope="col">Total</th>
                        <th scope="col">Observação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comanda.itens && comanda.itens.length > 0 ? (
                        comanda.itens.map(item => (
                          <tr key={item.id}>
                            <td>{item.nome_produto}</td>
                            <td>{item.quantidade}</td>
                            <td>R$ {parseFloat(item.preco_unitario_momento).toFixed(2)}</td>
                            <td>R$ {parseFloat(item.preco_unitario_momento * item.quantidade).toFixed(2)}</td>
                            <td>{item.observacao || '-'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center">Nenhum item nesta comanda</td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  <div className="px-4 py-3 border-top">
                    <Row>
                      <Col md="6">
                        <Button color="primary" onClick={handleAddItem} className="mr-2">
                          <i className="fas fa-plus"></i> Adicionar Item
                        </Button>
                        <Button
                          color="info"
                          type="button"
                          onClick={() => imprimirComanda(comanda)}
                          disabled={!comanda}
                        >
                          <i className="fas fa-print"></i> Imprimir Comanda (POS-58)
                        </Button>
                      </Col>
                      <Col md="6" className="text-right">
                        <Button color="success" onClick={handleFecharComanda}>
                          <i className="fas fa-cash-register"></i> Fechar Comanda
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </>
              )}
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Modal para adicionar item */}
      <Modal isOpen={modalOpen} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>Adicionar Item à Comanda</ModalHeader>
        <Form onSubmit={handleSubmitItem}>
          <ModalBody>
            <FormGroup>
              <Label for="produto_id">Produto</Label>
              <Input
                type="select"
                name="produto_id"
                id="produto_id"
                value={novoItem.produto_id}
                onChange={(e) => setNovoItem(prev => ({ ...prev, produto_id: e.target.value }))}
                required
              >
                <option value="">Selecione um produto...</option>
                {produtos.map(produto => (
                  <option key={produto.id} value={produto.id}>
                    {produto.nome} - R$ {parseFloat(produto.preco).toFixed(2)}
                  </option>
                ))}
              </Input>
            </FormGroup>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="quantidade">Quantidade</Label>
                  <Input
                    type="number"
                    name="quantidade"
                    id="quantidade"
                    min="1"
                    value={novoItem.quantidade}
                    onChange={(e) => setNovoItem(prev => ({ ...prev, quantidade: parseInt(e.target.value) || 1 }))}
                    required
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="observacao">Observação</Label>
                  <Input
                    type="text"
                    name="observacao"
                    id="observacao"
                    placeholder="Ex: Sem cebola, bem passado..."
                    value={novoItem.observacao}
                    onChange={(e) => setNovoItem(prev => ({ ...prev, observacao: e.target.value }))}
                  />
                </FormGroup>
              </Col>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit">Adicionar</Button>
            <Button color="secondary" onClick={toggleModal}>Cancelar</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </>
  );
};

export default DetalheMesa;