import api from './api';

export const getCategorias = () => {
    return api.get('/categorias');
};

export const createCategoria = (data) => {
    return api.post('/categorias', data);
};

export const updateCategoria = (id, data) => {
    return api.put(`/categorias/${id}`, data);
};

export const deleteCategoria = (id) => {
    return api.delete(`/categorias/${id}`);
};