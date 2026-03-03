import axios from 'axios';

// Cria uma instância do axios com a URL base do seu back-end
// IMPORTANTE: Configure a variável VITE_API_BASE_URL no arquivo .env
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
});

// === A MÁGICA ACONTECE AQUI ===
// Isso é um "interceptor": uma função que é executada ANTES de cada requisição sair.
api.interceptors.request.use(async (config) => {
    // Pega o token que salvamos no localStorage após o login
    const token = localStorage.getItem('authToken');

    // Se o token existir, nós o adicionamos ao cabeçalho de autorização
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config; // Retorna a configuração modificada para o axios continuar a requisição
}, (error) => {
    return Promise.reject(error);
});

export default api;