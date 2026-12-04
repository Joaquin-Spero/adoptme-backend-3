import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, '..', '..');

const nodeEnv = process.env.NODE_ENV || 'development';
const envFile = nodeEnv === 'test' ? '.env.test' : '.env';

// Si el archivo no existe, dotenv no falla: las variables pueden venir
// del entorno (por ejemplo, desde Docker Compose).
dotenv.config({ path: path.join(rootDir, envFile), quiet: true });

const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return value;
};

export const environment = {
  NODE_ENV: nodeEnv,
  MONGO_URI: required('MONGO_URI'),
  PORT: Number(process.env.PORT) || 8080,
  MODE: process.env.MODE || nodeEnv,
  JWT_SECRET: required('JWT_SECRET'),
};
