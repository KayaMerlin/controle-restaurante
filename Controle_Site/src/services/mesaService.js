import api from './api';

export const getMesas = () => {
    return api.get('/mesas');
};

export const getComandaAtiva = (mesaId) => {
    return api.get(`/mesas/${mesaId}/comanda-ativa`);
};

export const createMesa = (data) => {
    return api.post('/mesas', data);
};

export const updateMesa = (id, data) => {
    return api.put(`/mesas/${id}`, data);
};

export const updateMesaStatus = (id, status) => {
    return api.put(`/mesas/${id}/status`, { status });
};

export const deleteMesa = (id) => {
    return api.delete(`/mesas/${id}`);
};