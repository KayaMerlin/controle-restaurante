import api from './api';

export const getProdutos = () => {
    return api.get('/produtos');
};

export const createProduto = (produto) => {
    return api.post('/produtos', produto);
};

export const updateProduto = (id, produto) => {
    return api.put(`/produtos/${id}`, produto);
};

export const deleteProduto = (id) => {
    return api.delete(`/produtos/${id}`);
};