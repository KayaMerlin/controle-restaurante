import api from './api';

export const login = (login, senha) => {
    // A instância 'api' já sabe que deve ir para http://localhost:3001
    return api.post('/api/auth/login', { 
        username: login, 
        password: senha 
    });
};

// No futuro, você pode adicionar outras funções aqui, como logout, etc.