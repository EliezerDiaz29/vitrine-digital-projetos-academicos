/** Montagem da aplicação Express: segurança, leitura do corpo, arquivos estáticos e rotas. */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import env from './config/env.js';
import routes from './routes/index.js';
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';

// Aplicação exportada sem abrir porta, para que os testes possam usá-la diretamente.
const app = express();

// Não anuncia a tecnologia do servidor e confia no primeiro proxy (IP real no limite de requisições).
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Segurança: cabeçalhos HTTP. Os arquivos de /uploads precisam ser
// carregados pelo frontend (outra origem), por isso o CORP é "cross-origin".
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  // CORS: aceita somente as origens configuradas em CORS_ORIGIN.
  cors({
    origin(origin, callback) {
      // Requisições sem origem (curl, testes, apps) são permitidas.
      if (!origin || env.corsOrigin.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);

// Compressão das respostas e leitura de corpos JSON e de formulários.
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Registro das requisições no console (desligado nos testes).
if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// Arquivos enviados (imagens otimizadas e PDFs) com cache de 7 dias.
app.use('/uploads', express.static(env.upload.dir, { maxAge: '7d', index: false }));

// Versionamento da API REST.
app.use('/api/v1', routes);

// Os dois últimos tratam rotas inexistentes e erros; a ordem importa.
app.use(notFound);
app.use(errorHandler);

export default app;
