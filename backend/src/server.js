import app from './app.js';
import env from './config/env.js';
import sequelize from './config/sequelize.js';

async function bootstrap() {
  try {
    await sequelize.authenticate();
    console.log(`✔ Conectado ao banco "${env.db.database}" em ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.error('✖ Não foi possível conectar ao banco de dados:', error.message);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`🚀 API rodando em ${env.appUrl}/api (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} recebido. Encerrando...`);
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
