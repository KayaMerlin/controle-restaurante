import React, { useState, useEffect } from 'react';
import { createCategoria, deleteCategoria, getCategorias, updateCategoria } from '../../services/categoriaService';
import { Card, CardHeader, Container, Row, Table, Button, Modal, ModalHeader, ModalBody, Form, FormGroup, Label, Input, ModalFooter } from "reactstrap";
import Header from "components/Headers/Header.js";

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategoria, setCurrentCategoria] = useState(null);

  const fetchCategorias = async () => {
    try {
      const response = await getCategorias();
      setCategorias(response.data);
    } catch (error) {
      console.error("Erro ao buscar categorias:", error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  const toggleModal = () => setModalOpen(!modalOpen);

  const handleNew = () => {
    setCurrentCategoria({ nome: '' });
    setIsEditing(false);
    toggleModal();
  };

  const handleEdit = (categoria) => {
    setCurrentCategoria(categoria);
    setIsEditing(true);
    toggleModal();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar esta categoria?")) {
      try {
        await deleteCategoria(id);
        fetchCategorias();
      } catch (error) {
        console.error("Erro ao deletar categoria:", error);
        alert("Erro ao deletar categoria. Verifique se ela não está sendo usada por produtos.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateCategoria(currentCategoria.id, { nome: currentCategoria.nome });
      } else {
        await createCategoria({ nome: currentCategoria.nome });
      }
      toggleModal();
      fetchCategorias();
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
      alert("Erro ao salvar categoria. Verifique os dados e tente novamente.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentCategoria(prevState => ({ ...prevState, [name]: value }));
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <div className="col">
            <Card className="shadow">
              <CardHeader className="border-0 d-flex justify-content-between">
                <h3 className="mb-0">Categorias de Produtos</h3>
                <Button color="primary" onClick={handleNew}>Nova Categoria</Button>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Nome</th>
                    <th scope="col" />
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="3" className="text-center">Carregando...</td>
                    </tr>
                  ) : categorias.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="text-center">Nenhuma categoria encontrada</td>
                    </tr>
                  ) : (
                    categorias.map(cat => (
                      <tr key={cat.id}>
                        <td>{cat.id}</td>
                        <td>{cat.nome}</td>
                        <td className="text-right">
                          <Button color="info" size="sm" onClick={() => handleEdit(cat)} className="mr-2">Editar</Button>
                          <Button color="danger" size="sm" onClick={() => handleDelete(cat.id)}>Excluir</Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card>
          </div>
        </Row>
      </Container>

      <Modal isOpen={modalOpen} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>
          {isEditing ? 'Editar Categoria' : 'Nova Categoria'}
        </ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="nome">Nome da Categoria</Label>
              <Input
                type="text"
                name="nome"
                id="nome"
                value={currentCategoria?.nome || ''}
                onChange={handleChange}
                required
              />
            </FormGroup>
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

export default Categorias;