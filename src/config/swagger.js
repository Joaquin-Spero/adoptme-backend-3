import path from 'node:path';
import { fileURLToPath } from 'node:url';
import swaggerJSDoc from 'swagger-jsdoc';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, '..', '..');
const docsGlob = path.join(rootDir, 'src/docs/**/*.yaml').replaceAll('\\', '/');

const swaggerOpts = {
  definition: {
    openapi: '3.0.1',
    info: {
      title: 'AdoptMe API',
      version: '1.0.0',
      description: 'Documentacion de la API para adopcion de mascotas',
    },
    servers: [{ url: '/' }],
    tags: [
      { name: 'Users', description: 'Gestion de usuarios' },
      { name: 'Pets', description: 'Gestion de mascotas' },
    ],
  },
  apis: [docsGlob],
};

export const swaggerSpec = swaggerJSDoc(swaggerOpts);
