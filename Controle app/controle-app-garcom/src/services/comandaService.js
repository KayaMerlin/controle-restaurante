import api from './api';

export const getComanda = (id) => {
    return api.get(`/comandas/${id}`);
};

export const abrirComanda = (mesaId) => {
    return api.post('/comandas', { mesa_id: mesaId });
};

export const adicionarItem = (comandaId, itemData) => {
    return api.post(`/comandas/${comandaId}/itens`, itemData);
};

export const fecharComanda = (comandaId) => {
    return api.post(`/comandas/${comandaId}/pagar`);
};

export const fecharComandaELimpar = (comandaId) => {
    return api.post(`/comandas/${comandaId}/pagar-e-limpar`);
};