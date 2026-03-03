const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const categoriaRoutes = require('./routes/categoriaRoutes');
const ingredienteRoutes = require('./routes/ingredienteRoutes');
const authRoutes = require('./routes/authRoutes');
const mesaRoutes = require('./routes/mesaRoutes');
const produtoRoutes = require('./routes/produtoRoutes');
const comandaRoutes = require('./routes/comandaRoutes');
const relatorioRoutes = require('./routes/relatorioRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`📝 ${req.method} ${req.path} - ${new Date().toLocaleTimeString()}`);
  next();
});

app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/ingredientes', ingredienteRoutes);
app.use('/mesas', mesaRoutes);
app.use('/produtos', produtoRoutes);
app.use('/comandas', comandaRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/ingredientes', ingredienteRoutes);
app.use('/relatorios', relatorioRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando' });
});

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });

  socket.on('nova-comanda', (data) => {
    socket.broadcast.emit('comanda-atualizada', data);
  });

  socket.on('mesa-atualizada', (data) => {
    socket.broadcast.emit('mesa-atualizada', data);
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

module.exports = { app, server, io };


