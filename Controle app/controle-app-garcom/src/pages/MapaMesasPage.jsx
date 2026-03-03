// src/pages/MapaMesasPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMesas } from '../services/mesaService';

// Estilos otimizados para mobile
const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
    backgroundColor: '#f4f5f7',
    minHeight: '100vh'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#32325d'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '15px',
    padding: '0 10px'
  },
  mesaCard: {
    aspectRatio: '1',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    textDecoration: 'none',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '1.2rem',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    padding: '15px'
  },
  mesaCardHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 15px rgba(0, 0, 0, 0.2)'
  },
  mesaNumero: {
    fontSize: '1.8rem',
    marginBottom: '5px'
  },
  mesaStatus: {
    fontSize: '0.9rem',
    opacity: 0.9
  },
  logoutButton: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '10px 20px',
    backgroundColor: '#f5365c',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'livre': return '#2dce89'; // verde
    case 'ocupada': return '#fb6340'; // vermelho
    case 'reservada': return '#ffd600'; // amarelo
    default: return '#8898aa'; // cinza
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'livre': return 'LIVRE';
    case 'ocupada': return 'OCUPADA';
    case 'reservada': return 'RESERVADA';
    default: return 'DESCONHECIDA';
  }
};

export default function MapaMesasPage() {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMesas = async () => {
    try {
      const response = await getMesas();
      setMesas(response.data);
    } catch (error) {
      console.error('Erro ao buscar mesas:', error);
      // Se não estiver autenticado, redireciona para login
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMesas();

    // Atualiza automaticamente a cada 10 segundos
    const interval = setInterval(fetchMesas, 10000);
    return () => clearInterval(interval);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Carregando mesas...
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <button style={styles.logoutButton} onClick={handleLogout}>
        Sair
      </button>

      <h1 style={styles.header}>Mapa do Salão</h1>

      <div style={styles.grid}>
        {mesas.map(mesa => (
          <Link
            key={mesa.id}
            to={`/mesa/${mesa.id}`}
            style={{
              ...styles.mesaCard,
              backgroundColor: getStatusColor(mesa.status)
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
            }}
          >
            <div style={styles.mesaNumero}>{mesa.numero}</div>
            <div style={styles.mesaStatus}>{getStatusText(mesa.status)}</div>
            {mesa.status === 'ocupada' && mesa.comanda_id && (
              <div style={{ fontSize: '0.8rem', marginTop: '5px' }}>
                R$ {parseFloat(mesa.valor_total || 0).toFixed(2)}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
