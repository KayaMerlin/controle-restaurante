const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

console.log('🚀 Iniciando app simples (sem banco de dados)...');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log('✅ Middleware configurado');

app.get('/health', (req, res) => {
  console.log('📊 Health check solicitado');
  res.json({
    status: 'OK',
    message: 'Servidor funcionando (modo simples)',
    timestamp: new Date().toISOString()
  });
});

app.get('/test', (req, res) => {
  res.json({
    message: 'API funcionando!',
    version: '1.0.0',
    mode: 'simple'
  });
});

io.on('connection', (socket) => {
  console.log('📱 Cliente conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('📱 Cliente desconectado:', socket.id);
  });

  socket.on('ping', (data) => {
    console.log('🏓 Ping recebido:', data);
    socket.emit('pong', { message: 'Pong!', timestamp: new Date() });
  });
});

console.log('🔗 Socket.IO configurado');

app.use((err, req, res, next) => {
  console.error('❌ Erro:', err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

console.log('✅ App simples configurado com sucesso');

module.exports = { app, server, io };

