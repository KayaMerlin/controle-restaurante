// src/pages/ComandaPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComandaAtiva } from '../services/mesaService';
import { abrirComanda, fecharComanda, fecharComandaELimpar, adicionarItem } from '../services/comandaService';
import { getProdutos } from '../services/produtoService';
import { getCategorias } from '../services/categoriaService';
import { imprimirComanda } from '../utils/printComanda';

// Estilos otimizados para mobile
const styles = {
  container: {
    padding: '20px',
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#f4f5f7',
    minHeight: '100vh'
  },
  header: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  mesaInfo: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#32325d',
    marginBottom: '10px'
  },
  valorTotal: {
    fontSize: '1.2rem',
    color: '#fb6340',
    fontWeight: 'bold'
  },
  section: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#32325d',
    marginBottom: '15px',
    borderBottom: '2px solid #e9ecef',
    paddingBottom: '10px'
  },
  button: {
    padding: '15px 20px',
    backgroundColor: '#5e72e4',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    width: '100%',
    marginBottom: '10px'
  },
  buttonDanger: {
    backgroundColor: '#f5365c'
  },
  buttonSuccess: {
    backgroundColor: '#2dce89'
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #e9ecef'
  },
  itemInfo: {
    flex: 1
  },
  itemName: {
    fontWeight: 'bold',
    color: '#32325d'
  },
  itemDetails: {
    fontSize: '0.9rem',
    color: '#8898aa'
  },
  itemPrice: {
    fontWeight: 'bold',
    color: '#fb6340'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#32325d'
  },
  select: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    backgroundColor: 'white'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem'
  },
  addButton: {
    padding: '12px 20px',
    backgroundColor: '#2dce89',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    marginTop: '10px'
  },
  backButton: {
    position: 'fixed',
    top: '20px',
    left: '20px',
    padding: '10px 15px',
    backgroundColor: '#8898aa',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#8898aa'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '15px'
  }
};

export default function ComandaPage() {
  const { id } = useParams(); // ID da mesa
  const navigate = useNavigate();

  const [comanda, setComanda] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estado para adicionar novos itens
  const [selectedCategoria, setSelectedCategoria] = useState('');
  const [selectedProduto, setSelectedProduto] = useState('');
  const [quantidade, setQuantidade] = useState(1);

  const fetchData = async () => {
    try {
      // Buscar comanda ativa da mesa
      const comandaResponse = await getComandaAtiva(id);
      setComanda(comandaResponse.data);

      // Buscar produtos e categorias para o formulário
      const [produtosRes, categoriasRes] = await Promise.all([
        getProdutos(),
        getCategorias()
      ]);
      setProdutos(produtosRes.data);
      setCategorias(categoriasRes.data);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, navigate]);

  const handleAbrirComanda = async () => {
    if (window.confirm(`Abrir uma nova comanda para a Mesa ${id}?`)) {
      try {
        await abrirComanda(id);
        fetchData(); // Recarrega os dados
      } catch (error) {
        console.error('Erro ao abrir comanda:', error);
        alert('Erro ao abrir comanda.');
      }
    }
  };

  const handleFecharComanda = async () => {
    if (window.confirm(`Fechar a comanda ${comanda.id} e liberar a mesa?`)) {
      try {
        await fecharComanda(comanda.id);
        navigate('/'); // Volta para o mapa de mesas
      } catch (error) {
        console.error('Erro ao fechar comanda:', error);
        alert('Erro ao fechar comanda.');
      }
    }
  };

  const handleFecharComandaELimpar = async () => {
    if (!comanda) return;
    if (window.confirm(`Fechar a comanda ${comanda.id}, liberar a mesa e LIMPAR todos os pedidos?\n\nEssa ação não poderá ser desfeita.`)) {
      try {
        await fecharComandaELimpar(comanda.id);
        navigate('/'); // Volta para o mapa de mesas
      } catch (error) {
        console.error('Erro ao fechar e limpar comanda:', error);
        alert('Erro ao fechar e limpar comanda.');
      }
    }
  };

  const handleAddItem = async () => {
    if (!selectedProduto || quantidade <= 0) {
      alert('Selecione um produto e quantidade válida.');
      return;
    }

    try {
      await adicionarItem(comanda.id, {
        produto_id: selectedProduto,
        quantidade: quantidade
      });

      // Limpar formulário e recarregar dados
      setSelectedCategoria('');
      setSelectedProduto('');
      setQuantidade(1);
      fetchData();
    } catch (error) {
      console.error('Erro ao adicionar item:', error);
      alert('Erro ao adicionar item.');
    }
  };

  const produtosFiltrados = produtos.filter(p =>
    !selectedCategoria ? true : String(p.categoria_id) === String(selectedCategoria)
  );

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Carregando comanda...
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <button style={styles.backButton} onClick={() => navigate('/')}>
        ← Voltar
      </button>

      <div style={styles.header}>
        <div style={styles.mesaInfo}>Mesa {id}</div>
        {comanda && (
          <div style={styles.valorTotal}>
            Valor Total: R$ {parseFloat(comanda.valor_total || 0).toFixed(2)}
          </div>
        )}
      </div>

      {!comanda ? (
        // MESA LIVRE - Mostrar botão para abrir comanda
        <div style={styles.section}>
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🪑</div>
            <h3>Esta mesa está livre</h3>
            <p>Toque no botão abaixo para abrir uma nova comanda</p>
            <button
              style={{ ...styles.button, ...styles.buttonSuccess }}
              onClick={handleAbrirComanda}
            >
              ABRIR COMANDA
            </button>
          </div>
        </div>
      ) : (
        // MESA OCUPADA - Mostrar comanda ativa
        <>
          {/* ITENS PEDIDOS */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>🍽️ Itens Pedidos</h3>
            {comanda.itens && comanda.itens.length > 0 ? (
              comanda.itens.map((item, index) => (
                <div key={index} style={styles.itemRow}>
                  <div style={styles.itemInfo}>
                    <div style={styles.itemName}>
                      {item.quantidade}x {item.produto_nome}
                    </div>
                    <div style={styles.itemDetails}>
                      R$ {parseFloat(item.preco_unitario_momento).toFixed(2)} cada
                    </div>
                  </div>
                  <div style={styles.itemPrice}>
                    R$ {(item.quantidade * item.preco_unitario_momento).toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🍽️</div>
                <p>Nenhum item pedido ainda</p>
              </div>
            )}
          </div>

          {/* ADICIONAR NOVO PEDIDO */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>➕ Adicionar Novo Pedido</h3>

            <div style={styles.formGroup}>
              <label style={styles.label}>Categoria</label>
              <select
                style={styles.select}
                value={selectedCategoria}
                onChange={(e) => {
                  setSelectedCategoria(e.target.value);
                  setSelectedProduto(''); // Limpar produto selecionado
                }}
              >
                <option value="">Selecione uma categoria...</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nome}</option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Produto</label>
              <select
                style={styles.select}
                value={selectedProduto}
                onChange={(e) => setSelectedProduto(e.target.value)}
                disabled={!selectedCategoria}
              >
                <option value="">
                  {selectedCategoria ? 'Selecione um produto...' : 'Selecione uma categoria primeiro'}
                </option>
                {produtosFiltrados.map(prod => (
                  <option key={prod.id} value={prod.id}>
                    {prod.nome} - R$ {parseFloat(prod.preco).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Quantidade</label>
              <input
                style={styles.input}
                type="number"
                min="1"
                value={quantidade}
                onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)}
              />
            </div>

            <button
              style={styles.addButton}
              onClick={handleAddItem}
              disabled={!selectedProduto}
            >
              ➕ ADICIONAR AO PEDIDO
            </button>
          </div>

          {/* AÇÕES DA COMANDA */}
          <div style={styles.section}>
            <button
              style={{ ...styles.button, backgroundColor: '#11cdef' }}
              onClick={() => imprimirComanda(comanda, id)}
            >
              🖨️ IMPRIMIR COMANDA (POS-58)
            </button>
            <button
              style={{ ...styles.button, ...styles.buttonDanger }}
              onClick={handleFecharComanda}
            >
              💰 FECHAR CONTA
            </button>
            <button
              style={{ ...styles.button, backgroundColor: '#f3a712' }}
              onClick={handleFecharComandaELimpar}
            >
              🧹 FECHAR E LIMPAR MESA
            </button>
          </div>
        </>
      )}
    </div>
  );
}
