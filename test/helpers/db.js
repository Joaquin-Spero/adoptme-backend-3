import mongoose from 'mongoose';
import { environment } from '../../src/config/config.js';

mongoose.set('strictQuery', false);

const assertIsTestDatabase = async () => {
  const dbName = mongoose.connection.name;
  if (!dbName.toLowerCase().includes('test')) {
    await mongoose.disconnect();
    throw new Error(`La base de datos no es de test: ${dbName}`);
  }
};

export const connectTestDb = async () => {
  if (!environment.MONGO_URI) {
    throw new Error('MONGO_URI no esta definido en el entorno de test');
  }
  await mongoose.connect(environment.MONGO_URI);
  await assertIsTestDatabase();

  // La base es exclusivamente de test: se limpia antes de crear indices
  // para evitar duplicados viejos de una corrida anterior.
  await mongoose.connection.dropDatabase();

  // Espera a que Mongoose termine de crear los indices (por ejemplo, email unico)
  // antes de ejecutar los tests.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
};

export const clearTestDb = async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
};

export const disconnectTestDb = () => mongoose.disconnect();
