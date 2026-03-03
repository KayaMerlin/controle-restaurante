import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createMesa, deleteMesa, getMesas, updateMesa, updateMesaStatus } from '../../services/mesaService';
import { Card, CardHeader, Container, Row, Col, Table, Button, Modal, ModalHeader, ModalBody, Form, FormGroup, Label, Input, ModalFooter, Badge, DropdownMenu, DropdownItem, UncontrolledDropdown, DropdownToggle } from "reactstrap";
import Header from "components/Headers/Header.js";

const Mesas = () => {
  const [mesas, setMesas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingMesaId, setEditingMesaId] = useState(null);
  const [currentMesa, setCurrentMesa] = useState({ numero: '', status: 'livre' });
  const [loading, setLoading] = useState(true);

  const fetchMesas = async () => {
    try {
      const response = await getMesas();
      setMesas(response.data);
    } catch (error) {
      console.error("Erro ao buscar mesas:", error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMesas();
    // Atualizar a cada 30 segundos
    const interval = setInterval(fetchMesas, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleModal = () => setModalOpen(!modalOpen);

  const handleNew = () => {
    setCurrentMesa({ numero: '', status: 'livre' });
    setIsEditing(false);
    setEditingMesaId(null);
    toggleModal();
  };

  const handleEdit = (mesa) => {
    setCurrentMesa({ numero: mesa.numero, status: mesa.status });
    setIsEditing(true);
    setEditingMesaId(mesa.id);
    toggleModal();
  };

  const handleStatusChange = async (mesaId, newStatus) => {
    try {
      await updateMesaStatus(mesaId, newStatus);
      fetchMesas();
    } catch (error) {
      console.error("Erro ao alterar status da mesa:", error);
      alert("Erro ao alterar status da mesa.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar esta mesa?")) {
      try {
        await deleteMesa(id);
        fetchMesas();
      } catch (error) {
        console.error("Erro ao deletar mesa:", error);
        alert("Erro ao deletar mesa. Verifique se ela não está sendo usada.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        numero: currentMesa.numero,
        status: currentMesa.status
      };

      if (isEditing && editingMesaId) {
        await updateMesa(editingMesaId, data);
      } else {
        await createMesa(data);
      }

      toggleModal();
      fetchMesas();
    } catch (error) {
      console.error("Erro ao salvar mesa:", error);
      alert("Erro ao salvar mesa. Verifique os dados.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentMesa(prevState => ({ ...prevState, [name]: value }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'livre': return 'success';
      case 'ocupada': return 'danger';
      default: return 'secondary';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'livre': return 'Livre';
      case 'ocupada': return 'Ocupada';
      default: return 'Desconhecido';
    }
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <Col className="mb-5 mb-xl-0" xl="12">
            <Card className="shadow">
              <CardHeader className="border-0 d-flex justify-content-between">
                <h3 className="mb-0">Gerenciamento de Mesas</h3>
                <Button color="primary" onClick={handleNew}>
                  <i className="fas fa-plus"></i> Nova Mesa
                </Button>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Número</th>
                    <th scope="col">Status</th>
                    <th scope="col">Comanda</th>
                    <th scope="col">Valor</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center">Carregando...</td>
                    </tr>
                  ) : mesas.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center">Nenhuma mesa encontrada</td>
                    </tr>
                  ) : (
                    mesas.map(mesa => (
                      <tr key={mesa.id}>
                        <td>{mesa.id}</td>
                        <td>
                          <strong>{mesa.numero}</strong>
                        </td>
                        <td>
                          <Badge color={getStatusColor(mesa.status)}>
                            {getStatusText(mesa.status)}
                          </Badge>
                        </td>
                        <td>
                          {mesa.comanda_id ? (
                            <Link to={`/admin/mesas/${mesa.comanda_id}`}>
                              <Badge color="info" className="cursor-pointer">
                                #{mesa.comanda_id}
                              </Badge>
                            </Link>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td>
                          {mesa.valor_total ? (
                            <strong>R$ {parseFloat(mesa.valor_total).toFixed(2)}</strong>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td>
                          <UncontrolledDropdown>
                            <DropdownToggle
                              className="btn-icon-only text-light"
                              href="#pablo"
                              role="button"
                              size="sm"
                              color=""
                              onClick={(e) => e.preventDefault()}
                            >
                              <i className="fas fa-ellipsis-v" />
                            </DropdownToggle>
                            <DropdownMenu className="dropdown-menu-arrow" right>
                              <DropdownItem header>Ações da Mesa</DropdownItem>
                              <DropdownItem divider />
                              {mesa.status !== 'livre' && (
                                <DropdownItem onClick={() => handleStatusChange(mesa.id, 'livre')}>
                                  <i className="fas fa-check text-success"></i> Liberar Mesa
                                </DropdownItem>
                              )}
                              {mesa.status !== 'ocupada' && (
                                <DropdownItem onClick={() => handleStatusChange(mesa.id, 'ocupada')}>
                                  <i className="fas fa-utensils text-danger"></i> Ocupar Mesa
                                </DropdownItem>
                              )}
                              <DropdownItem onClick={() => handleEdit(mesa)}>
                                <i className="fas fa-edit"></i> Editar Mesa
                              </DropdownItem>
                              <DropdownItem divider />
                              <DropdownItem
                                className="text-danger"
                                onClick={() => handleDelete(mesa.id)}
                              >
                                <i className="fas fa-trash"></i> Excluir Mesa
                              </DropdownItem>
                            </DropdownMenu>
                          </UncontrolledDropdown>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card>
          </Col>
        </Row>
      </Container>

      <Modal isOpen={modalOpen} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>
          {isEditing ? 'Editar Mesa' : 'Nova Mesa'}
        </ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="numero">Número da Mesa</Label>
              <Input
                type="text"
                name="numero"
                id="numero"
                value={currentMesa.numero}
                onChange={handleChange}
                placeholder="Ex: Mesa 11, VIP 01, etc."
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="status">Status Inicial</Label>
              <Input
                type="select"
                name="status"
                id="status"
                value={currentMesa.status}
                onChange={handleChange}
              >
                <option value="livre">Livre</option>
                <option value="ocupada">Ocupada</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit">
              {isEditing ? 'Salvar Alterações' : 'Criar Mesa'}
            </Button>
            <Button color="secondary" onClick={toggleModal}>Cancelar</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </>
  );
};

export default Mesas;