import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, '..', '..');

const nodeEnv = process.env.NODE_ENV || 'development';

// Base comun para todos los entornos. En test, .env.test puede sobrescribirla.
dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });
if (nodeEnv === 'test') {
  // En test, .env.test tiene prioridad sobre .env.
  dotenv.config({ path: path.join(rootDir, '.env.test'), quiet: true, override: true });
}

const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return value;
};

const withTestDatabaseName = (uri) => {
  if (!uri) return uri;

  const [base, query] = uri.split('?');
  const lastSlash = base.lastIndexOf('/');
  const databaseName = base.slice(lastSlash + 1);

  if (databaseName.toLowerCase().includes('test')) {
    return uri;
  }

  const testBase = `${base}_test`;
  return query ? `${testBase}?${query}` : testBase;
};

const baseMongoUri = required('MONGO_URI');
const mongoUri =
  nodeEnv === 'test'
    ? process.env.MONGO_URI_TEST || withTestDatabaseName(baseMongoUri)
    : baseMongoUri;

export const environment = {
  NODE_ENV: nodeEnv,
  MONGO_URI: mongoUri,
  PORT: Number(process.env.PORT) || (nodeEnv === 'test' ? 3001 : 8080),
  MODE: process.env.MODE || nodeEnv,
  JWT_SECRET: required('JWT_SECRET'),
};
