import api from './api';

export const getIngredientes = () => {
    return api.get('/ingredientes');
};

export const createIngrediente = (data) => {
    return api.post('/ingredientes', data);
};

export const updateIngrediente = (id, data) => {
    return api.put(`/ingredientes/${id}`, data);
};

export const deleteIngrediente = (id) => {
    return api.delete(`/ingredientes/${id}`);
};