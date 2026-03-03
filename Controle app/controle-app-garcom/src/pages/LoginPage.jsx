// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as loginService } from '../services/authService';

// Estilos simples para começar
const styles = {
  container: { display: 'flex', flexDirection: 'column', padding: '20px', maxWidth: '400px', margin: '50px auto' },
  input: { padding: '15px', marginBottom: '10px', fontSize: '1rem', border: '1px solid #ccc', borderRadius: '5px' },
  button: { padding: '15px', fontSize: '1.1rem', backgroundColor: '#5e72e4', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  error: { color: 'red', textAlign: 'center', marginBottom: '10px' }
};

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await loginService(login, password);
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/'); // Redireciona para o Mapa de Mesas após o login
    } catch (err) {
      setError('Login ou senha inválidos.');
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={{ textAlign: 'center' }}>Login do Garçom</h1>
      <form onSubmit={handleLogin}>
        <input
          style={styles.input}
          type="text"
          placeholder="Login"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
        />
        <input
          style={styles.input}
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.button} type="submit">Entrar</button>
      </form>
    </div>
  );
}
