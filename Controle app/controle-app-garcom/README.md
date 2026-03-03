# 📱 App do Garçom - Controle de Restaurante

Aplicativo móvel para garçons gerenciarem pedidos e mesas em tempo real.

## 🚀 Como Executar

### Desenvolvimento Local
```bash
npm install
npm run dev
```

### Acesso via Dispositivo Externo (Celular/Tablet)

1. **Descubra o IP da sua máquina:**
   ```bash
   ip route get 8.8.8.8 | awk 'NR==1 {print $7}'
   ```

2. **Configure o arquivo `.env`:**
   ```env
   VITE_API_BASE_URL=http://SEU_IP_AQUI:3001
   ```
   Exemplo: `VITE_API_BASE_URL=http://192.168.1.165:3001`

3. **Certifique-se de que:**
   - O backend está rodando na porta 3001
   - O firewall permite conexões na porta 3001
   - O dispositivo está na mesma rede Wi-Fi

4. **Acesse no navegador do dispositivo:**
   ```
   http://SEU_IP_AQUI:5173
   ```

## 📋 Funcionalidades

- ✅ **Login seguro** com autenticação JWT
- ✅ **Mapa visual de mesas** com status em tempo real
- ✅ **Gerenciamento de comandas** completo
- ✅ **Adição rápida de pedidos** por categoria
- ✅ **Interface otimizada** para dispositivos móveis

## 🔧 Configuração

### Variáveis de Ambiente (.env)
```env
# URL base da API do backend
VITE_API_BASE_URL=http://localhost:3001
```

### Desenvolvimento vs Produção
- **Local:** `VITE_API_BASE_URL=http://localhost:3001`
- **Rede Local:** `VITE_API_BASE_URL=http://192.168.X.X:3001`
- **Produção:** Configure conforme seu servidor

## 📱 Fluxo de Uso

1. **Login** → Digite usuário e senha
2. **Mapa de Mesas** → Visualize status de todas as mesas
3. **Toque na Mesa** → Abra comanda ou veja pedidos existentes
4. **Gerencie Pedidos** → Adicione/remova itens, feche conta

## 🛠️ Tecnologias

- **React 18** com Vite
- **React Router** para navegação
- **Axios** para API calls
- **CSS-in-JS** para estilos
- **JWT** para autenticação