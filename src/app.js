import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import swaggerUIExpress from 'swagger-ui-express';

import errorHandler from './middlewares/errorHandler.js';
import { environment } from './config/config.js';
import { swaggerSpec } from './config/swagger.js';
import { addLogger } from './utils/index.js';

import usersRouter from './routes/users.router.js';
import petsRouter from './routes/pets.router.js';
import adoptionsRouter from './routes/adoption.router.js';
import sessionsRouter from './routes/sessions.router.js';
import mocksRouter from './routes/mocks.router.js';
import balancingRouter from './routes/balancing.router.js';
import proxyRouter from './routes/proxy.router.js';

const app = express();

mongoose.set('strictQuery', false);

app.disable('x-powered-by');
app.use(express.json());
app.use(cookieParser());
app.use(addLogger);

app.use('/api/docs', swaggerUIExpress.serve, swaggerUIExpress.setup(swaggerSpec));
app.use('/api/users', usersRouter);
app.use('/api/pets', petsRouter);
app.use('/api/adoptions', adoptionsRouter);
app.use('/api/sessions', sessionsRouter);

// La Entrega N°1 exige que /api/mocks siga disponible tambien en produccion/Docker.
app.use('/api/mocks', mocksRouter);

if (environment.MODE !== 'prod') {
  app.use('/api/proxy', proxyRouter);
}
app.use('/api/balancing', balancingRouter);

app.get('/', (req, res) => {
  res.json({
    name: 'AdoptMe API',
    version: '1.0.0',
    docs: '/api/docs',
    health: '/health',
  });
});

app.get('/health', (req, res) => {
  req.logger.http(`${req.method} - ${req.url} - ${new Date().toLocaleTimeString()}`);
  res.status(200).json({ health: 'server up', version: '1.0.0' });
});

app.use(errorHandler);

export const startServer = async () => {
  try {
    await mongoose.connect(environment.MONGO_URI);
    console.log('conectado a DB');

    app.listen(environment.PORT, () => {
      console.log(`Listening on ${environment.PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar la aplicacion:', error.message);
    process.exit(1);
  }
};

const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  startServer();
}

export { app };
