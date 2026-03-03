
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const categoriaRoutes = require('./routes/categoriaRoutes');
const ingredienteRoutes = require('./routes/ingredienteRoutes');
const produtoRoutes = require('./routes/produtoRoutes');
const mesaRoutes = require('./routes/mesaRoutes');
const comandaRoutes = require('./routes/comandaRoutes');
const authRoutes = require('./routes/authRoutes');
const relatorioRoutes = require('./routes/relatorioRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

const port = 3001;

app.use(cors());
app.use(express.json());

app.set('io', io);

app.get('/', (req, res) => {
    res.send('API do Restaurante está funcionando!');
});

app.use('/', authRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/ingredientes', ingredienteRoutes);
app.use('/produtos', produtoRoutes);
app.use('/mesas', mesaRoutes);
app.use('/comandas', comandaRoutes);
app.use('/relatorios', relatorioRoutes);

io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    socket.on('join-table', (tableId) => {
        socket.join(`table-${tableId}`);
        console.log(`Cliente ${socket.id} entrou na sala table-${tableId}`);
    });

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

server.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});