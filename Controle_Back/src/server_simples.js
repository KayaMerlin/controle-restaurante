console.log('🚀 Iniciando servidor simples...');

const { server } = require('./app_simples');

const PORT = process.env.PORT || 3001;

console.log(`📍 Tentando iniciar na porta ${PORT}...`);

server.listen(PORT, () => {
  console.log(`✅ Servidor rodando na porta ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Test route: http://localhost:${PORT}/test`);
  console.log(`🔗 Socket.IO habilitado para tempo real`);
  console.log('');
  console.log('🎉 Servidor iniciado com sucesso!');
  console.log('Pressione Ctrl+C para parar...');
}).on('error', (err) => {
  console.error('❌ Erro ao iniciar servidor:', err.message);
  if (err.code === 'EADDRINUSE') {
    console.error(`🚫 Porta ${PORT} já está em uso`);
  }
  process.exit(1);
});

