import React, { useState, useEffect } from 'react';
import { getProdutos, createProduto, updateProduto, deleteProduto } from '../../services/produtoService';
import { getCategorias } from '../../services/categoriaService';
import { getIngredientes } from '../../services/ingredienteService';
import { Card, CardHeader, Container, Row, Table, Button, Modal, ModalHeader, ModalBody, Form, FormGroup, Label, Input, ModalFooter, Col } from "reactstrap";
import Header from "components/Headers/Header.js";

const Produtos = () => {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  // Estado para o builder da receita
  const [receitaIngredienteId, setReceitaIngredienteId] = useState('');
  const [receitaQuantidade, setReceitaQuantidade] = useState(0);

  const fetchData = async () => {
    try {
      const [resProdutos, resCategorias, resIngredientes] = await Promise.all([
        getProdutos(),
        getCategorias(),
        getIngredientes()
      ]);
      setProdutos(resProdutos.data);
      setCategorias(resCategorias.data);
      setIngredientes(resIngredientes.data);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleModal = () => setModalOpen(!modalOpen);

  const handleNew = () => {
    setCurrentItem({ nome: '', descricao: '', preco: 0, categoria_id: '', receita: [] });
    setIsEditing(false);
    toggleModal();
  };

  // NOTA: Para editar um produto, precisaríamos de um endpoint GET /produtos/:id que retornasse a receita junto.
  // Por simplicidade, o handleEdit focará nos dados principais. A edição de receita seria um passo extra.
  const handleEdit = (item) => {
    // Garante que sempre exista um array de receita
    const itemComReceita = {
      ...item,
      receita: item.receita || []
    };
    setCurrentItem(itemComReceita);
    setIsEditing(true);
    toggleModal();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja deletar este produto?")) {
      try {
        await deleteProduto(id);
        fetchData();
      } catch (error) {
        console.error("Erro ao deletar produto:", error);
        alert("Erro ao deletar produto. Verifique se ele não está sendo usado em comandas.");
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentItem(prevState => ({ ...prevState, [name]: value }));
  };

  const handleAddIngrediente = () => {
    if (!receitaIngredienteId || receitaQuantidade <= 0) {
      alert("Selecione um ingrediente e informe uma quantidade válida.");
      return;
    }
    const ingrediente = ingredientes.find(i => i.id === parseInt(receitaIngredienteId));
    const novaReceita = [...currentItem.receita, {
      ingrediente_id: ingrediente.id,
      ingrediente_nome: ingrediente.nome, // Para exibição na tela
      quantidade_necessaria: receitaQuantidade
    }];
    setCurrentItem(prevState => ({ ...prevState, receita: novaReceita }));
    // Limpa os campos do builder
    setReceitaIngredienteId('');
    setReceitaQuantidade(0);
  };

  const handleRemoveIngrediente = (indexToRemove) => {
    const novaReceita = currentItem.receita.filter((_, index) => index !== indexToRemove);
    setCurrentItem(prevState => ({ ...prevState, receita: novaReceita }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Remove o 'ingrediente_nome' antes de enviar para a API
    const payload = {
      ...currentItem,
      receita: currentItem.receita.map(({ingrediente_id, quantidade_necessaria}) => ({ingrediente_id, quantidade_necessaria}))
    };

    try {
      if (isEditing) {
        await updateProduto(currentItem.id, payload);
      } else {
        await createProduto(payload);
      }
      toggleModal();
      fetchData();
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      alert("Erro ao salvar produto. Verifique os dados e tente novamente.");
    }
  };

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        <Row>
          <div className="col">
            <Card className="shadow">
              <CardHeader className="border-0 d-flex justify-content-between">
                <h3 className="mb-0">Cardápio (Produtos)</h3>
                <Button color="primary" onClick={handleNew}>Novo Produto</Button>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th>Nome</th><th>Descrição</th><th>Preço</th><th>Categoria</th><th />
                  </tr>
                </thead>
                <tbody>
                  {produtos.map(produto => (
                    <tr key={produto.id}>
                      <th scope="row">{produto.nome}</th>
                      <td>{produto.descricao}</td>
                      <td>R$ {parseFloat(produto.preco).toFixed(2)}</td>
                      <td>{produto.categoria_nome}</td>
                      <td className="text-right">
                        <Button color="info" size="sm" onClick={() => handleEdit(produto)}>Editar</Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(produto.id)}>Excluir</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>
        </Row>
      </Container>

      <Modal isOpen={modalOpen} toggle={toggleModal} size="lg">
        <ModalHeader toggle={toggleModal}>{isEditing ? 'Editar Produto' : 'Novo Produto'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            {/* CAMPOS PRINCIPAIS */}
            <Row>
              <Col md={8}><FormGroup><Label>Nome</Label><Input type="text" name="nome" value={currentItem?.nome || ''} onChange={handleChange} required /></FormGroup></Col>
              <Col md={4}><FormGroup><Label>Preço</Label><Input type="number" step="0.01" name="preco" value={currentItem?.preco || 0} onChange={handleChange} required /></FormGroup></Col>
            </Row>
            <FormGroup><Label>Descrição</Label><Input type="textarea" name="descricao" value={currentItem?.descricao || ''} onChange={handleChange} /></FormGroup>
            <FormGroup>
              <Label>Categoria</Label>
              <Input type="select" name="categoria_id" value={currentItem?.categoria_id || ''} onChange={handleChange} required>
                <option value="">Selecione...</option>
                {categorias.map(cat => (<option key={cat.id} value={cat.id}>{cat.nome}</option>))}
              </Input>
            </FormGroup>

            <hr />
            {/* BUILDER DE RECEITA */}
            <h5>Receita</h5>
            <Table size="sm">
              <thead><tr><th>Ingrediente</th><th>Quantidade</th><th></th></tr></thead>
              <tbody>
                {(currentItem?.receita || []).map((item, index) => (
                  <tr key={index}>
                    <td>{item.ingrediente_nome}</td>
                    <td>{item.quantidade_necessaria}</td>
                    <td><Button color="danger" size="sm" onClick={() => handleRemoveIngrediente(index)}>X</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Row className="align-items-end">
              <Col md={6}><FormGroup><Label>Adicionar Ingrediente</Label>
              <Input type="select" value={receitaIngredienteId} onChange={(e) => setReceitaIngredienteId(e.target.value)}>
                <option value="">Selecione...</option>
                {ingredientes.map(ing => (<option key={ing.id} value={ing.id}>{ing.nome}</option>))}
              </Input></FormGroup></Col>
              <Col md={4}><FormGroup><Label>Quantidade</Label><Input type="number" step="0.001" value={receitaQuantidade} onChange={(e) => setReceitaQuantidade(e.target.value)} /></FormGroup></Col>
              <Col md={2}><FormGroup><Button color="success" type="button" onClick={handleAddIngrediente}>+</Button></FormGroup></Col>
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

export default Produtos;