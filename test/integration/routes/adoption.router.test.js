import { expect } from 'chai';
import supertest from 'supertest';
import mongoose from 'mongoose';

import { baseUrl } from '../../helpers/server.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from '../../helpers/db.js';

const requester = supertest(baseUrl);

const newObjectId = () => new mongoose.Types.ObjectId().toString();

const createUser = async (overrides = {}) => {
  const response = await requester.post('/api/sessions/register').send({
    first_name: 'Test',
    last_name: 'User',
    email: `test.${newObjectId()}@mail.com`,
    password: '123',
    ...overrides,
  });

  expect(response.statusCode).to.equal(200);
  return response.body.payload;
};

const createPet = async (overrides = {}) => {
  const response = await requester.post('/api/pets').send({
    name: 'Fido',
    specie: 'dog',
    birthDate: '2020-01-01',
    ...overrides,
  });

  expect(response.statusCode).to.equal(200);
  return response.body.payload;
};

const createAdoptionFixture = async () => {
  const userId = await createUser();
  const pet = await createPet();
  const response = await requester.post(`/api/adoptions/${userId}/${pet._id}`);

  return { userId, pet, response };
};

describe('Adoption Router', () => {
  before(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  after(async () => {
    await disconnectTestDb();
  });

  describe('GET /api/adoptions', () => {
    it('Deberia devolver una lista vacia cuando no hay adopciones', async () => {
      const { statusCode, body } = await requester.get('/api/adoptions');

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.payload).to.be.an('array').that.is.empty;
    });

    it('Deberia devolver las adopciones creadas', async () => {
      const { response } = await createAdoptionFixture();
      expect(response.statusCode).to.equal(200);

      const { statusCode, body } = await requester.get('/api/adoptions');

      expect(statusCode).to.equal(200);
      expect(body.payload).to.be.an('array').with.lengthOf(1);
      expect(body.payload[0]).to.have.property('_id');
      expect(body.payload[0]).to.have.property('owner');
      expect(body.payload[0]).to.have.property('pet');
    });
  });

  describe('GET /api/adoptions/:aid', () => {
    it('Deberia devolver una adopcion existente por su id', async () => {
      const { response: createResponse } = await createAdoptionFixture();
      const adoptionId = createResponse.body.payload._id;

      const { statusCode, body } = await requester.get(`/api/adoptions/${adoptionId}`);

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.payload._id).to.equal(adoptionId);
    });

    it('Deberia devolver 404 si el id es valido pero no existe', async () => {
      const { statusCode, body } = await requester.get(`/api/adoptions/${newObjectId()}`);

      expect(statusCode).to.equal(404);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Adoption not found');
    });

    it('Deberia devolver 400 si el id es invalido', async () => {
      const { statusCode, body } = await requester.get('/api/adoptions/not-a-valid-id');

      expect(statusCode).to.equal(400);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Invalid adoption id');
    });
  });

  describe('POST /api/adoptions/:uid/:pid', () => {
    it('Deberia crear la adopcion y actualizar usuario y mascota', async () => {
      const userId = await createUser();
      const pet = await createPet();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/${userId}/${pet._id}`,
      );

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.message).to.equal('Pet adopted');
      expect(body.payload).to.have.property('_id');

      const userResponse = await requester.get(`/api/users/${userId}`);
      expect(userResponse.statusCode).to.equal(200);
      expect(userResponse.body.payload.pets).to.have.lengthOf(1);
      expect(userResponse.body.payload.pets[0]._id).to.equal(pet._id);

      const petsResponse = await requester.get('/api/pets');
      const adoptedPet = petsResponse.body.payload.find((item) => item._id === pet._id);
      expect(adoptedPet.adopted).to.equal(true);
      expect(adoptedPet.owner).to.equal(userId);

      const adoptionsResponse = await requester.get('/api/adoptions');
      expect(adoptionsResponse.body.payload).to.have.lengthOf(1);
    });

    it('Deberia devolver 404 si el usuario no existe', async () => {
      const pet = await createPet();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/${newObjectId()}/${pet._id}`,
      );

      expect(statusCode).to.equal(404);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('User not found');
    });

    it('Deberia devolver 404 si la mascota no existe', async () => {
      const userId = await createUser();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/${userId}/${newObjectId()}`,
      );

      expect(statusCode).to.equal(404);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Pet not found');
    });

    it('Deberia devolver 400 si la mascota ya fue adoptada', async () => {
      const { pet } = await createAdoptionFixture();
      const anotherUserId = await createUser();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/${anotherUserId}/${pet._id}`,
      );

      expect(statusCode).to.equal(400);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Pet is already adopted');
    });

    it('Deberia devolver 400 si el id de usuario es invalido', async () => {
      const pet = await createPet();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/not-a-valid-id/${pet._id}`,
      );

      expect(statusCode).to.equal(400);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Invalid user id');
    });

    it('Deberia devolver 400 si el id de mascota es invalido', async () => {
      const userId = await createUser();

      const { statusCode, body } = await requester.post(
        `/api/adoptions/${userId}/not-a-valid-id`,
      );

      expect(statusCode).to.equal(400);
      expect(body.status).to.equal('error');
      expect(body.error).to.equal('Invalid pet id');
    });
  });
});
