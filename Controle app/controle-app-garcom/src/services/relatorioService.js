// src/services/relatorioService.js
import api from './api';

export const getRelatorioVendas = (params = {}) => {
    const queryParams = new URLSearchParams();

    if (params.dataInicio) queryParams.append('data_inicio', params.dataInicio);
    if (params.dataFim) queryParams.append('data_fim', params.dataFim);

    return api.get(`/relatorios/vendas?${queryParams.toString()}`);
};

export const getRelatorioEstoque = () => {
    return api.get('/relatorios/estoque');
};