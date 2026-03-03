require('dotenv').config();

console.log('===========================================');
console.log('  INICIANDO SERVIDOR BACKEND');
console.log('===========================================');
console.log('');

const { server } = require('./app');

const PORT = process.env.PORT || 3001;

server.listen(PORT, '0.0.0.0', () => {
  console.log('✅ SERVIDOR INICIADO COM SUCESSO!');
  console.log('');
  console.log(`🚀 Porta: ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Socket.IO: Habilitado`);
  console.log(`🌐 Acessível pela rede local`);
  console.log('');
  console.log('===========================================');
  console.log('  AGUARDANDO REQUISIÇÕES...');
  console.log('===========================================');
  console.log('');
}).on('error', (err) => {
  console.error('❌ ERRO ao iniciar servidor:', err.message);
  if (err.code === 'EADDRINUSE') {
    console.error(`🚫 Porta ${PORT} já está em uso!`);
    console.error('Execute: limpar_processos.bat');
  }
  process.exit(1);
});


