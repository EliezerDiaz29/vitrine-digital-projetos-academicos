/** Ponto de entrada da API: testa o banco, abre a porta e trata o encerramento. */
import app from './app.js';
import env from './config/env.js';
import sequelize from './config/sequelize.js';

// Inicializa o servidor somente se a conexão com o banco funcionar.
async function bootstrap() {
  try {
    await sequelize.authenticate();
    console.log(`Conectado ao banco "${env.db.database}" em ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.error('Não foi possível conectar ao banco de dados:', error.message);
    process.exit(1);
  }

  // Começa a receber requisições.
  const server = app.listen(env.port, () => {
    console.log(`API rodando em ${env.appUrl}/api (${env.nodeEnv})`);
  });

  // Encerramento limpo: fecha o servidor e depois a conexão com o banco.
  const shutdown = async (signal) => {
    console.log(`\n${signal} recebido. Encerrando...`);
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  };

  // Sinais enviados pelo terminal (Ctrl+C) e por gerenciadores de processo.
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
