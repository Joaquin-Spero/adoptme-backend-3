import { Router } from 'express';
import compression from 'compression';

import { generateUser, generatePets, generateUsers } from '../mocks/mocking.module.js';
import { usersService, petsService } from '../services/index.js';

const router = Router();

const parseQuantity = (value, fallback = 50) => {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
};

router.get('/mockingpets', compression(), (req, res) => {
  const pets = generatePets(parseQuantity(req.query.quantity));
  res.send({ status: 'success', payload: pets });
});

router.get('/mockingusers', compression(), async (req, res, next) => {
  try {
    const users = await generateUsers(parseQuantity(req.query.quantity));
    res.send({ status: 'success', payload: users });
  } catch (error) {
    next(error);
  }
});

router.get('/mock-user', async (req, res, next) => {
  try {
    const user = await generateUser();
    res.send({ status: 'success', payload: user });
  } catch (error) {
    next(error);
  }
});

const generateData = async (req, res, next) => {
  try {
    const { users, pets } = req.body;

    if (users === undefined || pets === undefined) {
      return res.status(400).send({
        status: 'error',
        error: 'Los parametros users y pets son obligatorios',
      });
    }

    const usersQuantity = Number(users);
    const petsQuantity = Number(pets);

    if (
      !Number.isInteger(usersQuantity) ||
      usersQuantity < 0 ||
      !Number.isInteger(petsQuantity) ||
      petsQuantity < 0
    ) {
      return res.status(400).send({
        status: 'error',
        error: 'users y pets deben ser numeros enteros mayores o iguales a 0',
      });
    }

    const generatedUsers = await generateUsers(usersQuantity);
    const generatedPets = generatePets(petsQuantity);

    const createdUsers = await Promise.all(
      generatedUsers.map((user) => usersService.create(user)),
    );
    const createdPets = await Promise.all(
      generatedPets.map((pet) => petsService.create(pet)),
    );

    return res.send({
      status: 'success',
      message: 'Datos generados e insertados correctamente',
      payload: {
        users: createdUsers,
        pets: createdPets,
      },
    });
  } catch (error) {
    next(error);
  }
};

router.post('/generateData', generateData);
// Alias compatible con la version anterior del proyecto.
router.post('/generate-data', generateData);

export default router;
