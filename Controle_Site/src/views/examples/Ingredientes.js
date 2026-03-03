import React, { useState, useEffect } from 'react';
import { getIngredientes, createIngrediente, updateIngrediente, deleteIngrediente } from '../../services/ingredienteService';
import { Card, CardHeader, Container, Row, Table, Button, Modal, ModalHeader, ModalBody, Form, FormGroup, Label, Input, ModalFooter, Col } from "reactstrap";
import Header from "components/Headers/Header.js";

const Ingredientes = () => {
  const [ingredientes, setIngredientes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  const fetchIngredientes = async () => {
    try {
      const response = await getIngredientes();
      setIngredientes(response.data);
    } catch (error) {
      console.error("Erro ao buscar ingredientes:", error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    }
  };

  useEffect(() => {
    fetchIngredientes();
  }, []);

  const toggleModal = () => setModalOpen(!modalOpen);

  const handleNew = () => {
    setCurrentItem({ nome: '', unidade_medida: 'UN', estoque_minimo: 0 });
    setIsEditing(false);
    toggleModal();
  };

  const handleEdit = (item) => {
    setCurrentItem(item);
    setIsEditing(true);
    toggleModal();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar este ingrediente?")) {
      try {
        await deleteIngrediente(id);
        fetchIngredientes();
      } catch (error) {
        console.error("Erro ao deletar ingrediente:", error);
        alert("Não foi possível deletar. Verifique se o ingrediente não está sendo usado em alguma receita.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      nome: currentItem.nome,
      unidade_medida: currentItem.unidade_medida,
      estoque_minimo: currentItem.estoque_minimo,
    };

    try {
      if (isEditing) {
        await updateIngrediente(currentItem.id, data);
      } else {
        await createIngrediente(data);
      }
      toggleModal();
      fetchIngredientes();
    } catch (error) {
      console.error("Erro ao salvar ingrediente:", error);
      alert("Erro ao salvar ingrediente. Verifique os dados e tente novamente.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentItem(prevState => ({ ...prevState, [name]: value }));
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <div className="col">
            <Card className="shadow">
              <CardHeader className="border-0 d-flex justify-content-between">
                <h3 className="mb-0">Controle de Estoque</h3>
                <Button color="primary" onClick={handleNew}>Novo Ingrediente</Button>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">Estoque Atual</th>
                    <th scope="col">Unidade</th>
                    <th scope="col">Estoque Mínimo</th>
                    <th scope="col" />
                  </tr>
                </thead>
                <tbody>
                  {ingredientes.map(item => (
                    <tr key={item.id}>
                      <th scope="row">{item.nome}</th>
                      <td>{parseFloat(item.quantidade_atual).toFixed(3)}</td>
                      <td>{item.unidade_medida}</td>
                      <td>{parseFloat(item.estoque_minimo).toFixed(3)}</td>
                      <td className="text-right">
                        <Button color="info" size="sm" onClick={() => handleEdit(item)} className="mr-2">Editar</Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(item.id)}>Excluir</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>
        </Row>
      </Container>

      <Modal isOpen={modalOpen} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>{isEditing ? 'Editar Ingrediente' : 'Novo Ingrediente'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="nome">Nome do Ingrediente</Label>
              <Input type="text" name="nome" id="nome" value={currentItem?.nome || ''} onChange={handleChange} required />
            </FormGroup>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="unidade_medida">Unidade de Medida</Label>
                  <Input type="select" name="unidade_medida" id="unidade_medida" value={currentItem?.unidade_medida || 'UN'} onChange={handleChange}>
                    <option value="UN">Unidade (UN)</option>
                    <option value="KG">Quilograma (KG)</option>
                    <option value="L">Litro (L)</option>
                    <option value="ML">Mililitro (ML)</option>
                  </Input>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="estoque_minimo">Estoque Mínimo</Label>
                  <Input type="number" step="0.001" name="estoque_minimo" id="estoque_minimo" value={currentItem?.estoque_minimo || 0} onChange={handleChange} required />
                </FormGroup>
              </Col>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit">Salvar</Button>
            <Button color="secondary" onClick={toggleModal}>Cancelar</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </>
  );
};

export default Ingredientes;