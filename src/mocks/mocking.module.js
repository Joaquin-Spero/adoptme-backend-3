import { faker } from '@faker-js/faker';
import { createHash } from '../utils/index.js';

export const MOCK_PASSWORD = 'coder123';

const PET_SPECIES = ['dog', 'cat', 'bird', 'fish', 'hamster'];

const normalizeQuantity = (quantity, fallback = 50) => {
  const parsed = Number(quantity);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
};

const buildUser = (hashedPassword) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    first_name: firstName,
    last_name: lastName,
    email: `mock.${faker.string.uuid()}@mail.com`,
    password: hashedPassword,
    role: faker.helpers.arrayElement(['user', 'admin']),
    pets: [],
  };
};

/**
 * Genera un usuario mock.
 * La password siempre es coder123, hasheada con bcrypt.
 * @param {string} [hashedPassword] hash ya calculado para reutilizar en un lote
 * @returns {Promise<object>}
 */
export const generateUser = async (hashedPassword) => {
  const password = hashedPassword || (await createHash(MOCK_PASSWORD));
  return buildUser(password);
};

export const generatePet = () => {
  return {
    name: faker.person.firstName(),
    specie: faker.helpers.arrayElement(PET_SPECIES),
    birthDate: faker.date.past(),
    adopted: false,
  };
};

export const generatePets = (quantity = 50) => {
  return Array.from({ length: normalizeQuantity(quantity) }, generatePet);
};

/**
 * Genera usuarios mock. Por defecto genera 50.
 * @param {number} [quantity]
 * @returns {Promise<Array<object>>}
 */
export const generateUsers = async (quantity = 50) => {
  const total = normalizeQuantity(quantity);
  const hashedPassword = await createHash(MOCK_PASSWORD);

  return Array.from({ length: total }, () => buildUser(hashedPassword));
};
