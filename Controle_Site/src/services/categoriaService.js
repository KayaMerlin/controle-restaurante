import api from './api';

export const getCategorias = () => {
    return api.get('/categorias');
};

// No futuro, adicione aqui as funções para criar, atualizar e deletar
// export const createCategoria = (nome) => api.post('/categorias', { nome });