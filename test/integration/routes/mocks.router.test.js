import { expect } from 'chai';
import supertest from 'supertest';
import bcrypt from 'bcrypt';

import { baseUrl } from '../../helpers/server.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from '../../helpers/db.js';

const requester = supertest(baseUrl);

describe('Mocks Router', () => {
  before(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  after(async () => {
    await disconnectTestDb();
  });

  describe('GET /api/mocks/mockingusers', () => {
    it('Deberia generar 50 usuarios por defecto con password coder123 hasheada', async () => {
      const { statusCode, body } = await requester.get('/api/mocks/mockingusers');

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.payload).to.have.lengthOf(50);
      expect(body.payload[0].pets).to.deep.equal([]);
      expect(['user', 'admin']).to.include(body.payload[0].role);
      expect(await bcrypt.compare('coder123', body.payload[0].password)).to.equal(true);
    });

    it('Deberia respetar el parametro quantity', async () => {
      const { body } = await requester.get('/api/mocks/mockingusers?quantity=3');

      expect(body.payload).to.have.lengthOf(3);
    });
  });

  describe('GET /api/mocks/mockingpets', () => {
    it('Deberia generar 50 mascotas por defecto', async () => {
      const { statusCode, body } = await requester.get('/api/mocks/mockingpets');

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.payload).to.have.lengthOf(50);
      expect(body.payload[0]).to.have.property('adopted', false);
    });
  });

  describe('POST /api/mocks/generateData', () => {
    it('Deberia insertar en Mongo la cantidad de users y pets indicada', async () => {
      const { statusCode, body } = await requester
        .post('/api/mocks/generateData')
        .send({ users: 2, pets: 3 });

      expect(statusCode).to.equal(200);
      expect(body.status).to.equal('success');
      expect(body.payload.users).to.have.lengthOf(2);
      expect(body.payload.pets).to.have.lengthOf(3);

      const usersResponse = await requester.get('/api/users');
      const petsResponse = await requester.get('/api/pets');

      expect(usersResponse.body.payload).to.have.lengthOf(2);
      expect(petsResponse.body.payload).to.have.lengthOf(3);
      expect(await bcrypt.compare('coder123', body.payload.users[0].password)).to.equal(true);
    });

    it('Deberia devolver 400 si users o pets no son numeros validos', async () => {
      const { statusCode, body } = await requester
        .post('/api/mocks/generateData')
        .send({ users: 'dos', pets: 3 });

      expect(statusCode).to.equal(400);
      expect(body.status).to.equal('error');
    });
  });
});
