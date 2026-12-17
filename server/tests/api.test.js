process.env.JWT_SECRET = 'test_secret';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongod;
let token;

const sample = { service: 'payments-api', environment: 'production', version: 'v1.4.0', status: 'success' };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('Auth', () => {
  test('registers a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Jay', email: 'jay@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    token = res.body.token;
  });

  test('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Jay', email: 'jay@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('rejects invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'jay@test.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'jay@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});

describe('Deployments', () => {
  let id;

  test('blocks requests without a token', async () => {
    const res = await request(app).get('/api/deployments');
    expect(res.status).toBe(401);
  });

  test('creates a deployment', async () => {
    const res = await request(app).post('/api/deployments').set('Authorization', `Bearer ${token}`).send(sample);
    expect(res.status).toBe(201);
    expect(res.body.service).toBe('payments-api');
    id = res.body._id;
  });

  test('rejects invalid environment', async () => {
    const res = await request(app).post('/api/deployments').set('Authorization', `Bearer ${token}`).send({ ...sample, environment: 'moon' });
    expect(res.status).toBe(400);
  });

  test('lists and filters deployments', async () => {
    await request(app).post('/api/deployments').set('Authorization', `Bearer ${token}`).send({ ...sample, service: 'auth-svc', environment: 'staging', status: 'failed' });
    const all = await request(app).get('/api/deployments').set('Authorization', `Bearer ${token}`);
    expect(all.body.total).toBe(2);
    const filtered = await request(app).get('/api/deployments?status=failed').set('Authorization', `Bearer ${token}`);
    expect(filtered.body.total).toBe(1);
    expect(filtered.body.items[0].service).toBe('auth-svc');
  });

  test('updates a deployment', async () => {
    const res = await request(app).put(`/api/deployments/${id}`).set('Authorization', `Bearer ${token}`).send({ status: 'rolled-back' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('rolled-back');
  });

  test('returns stats', async () => {
    const res = await request(app).get('/api/deployments/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.byEnvironment.staging).toBe(1);
  });

  test('returns 400 for a malformed id and 404 for a missing one', async () => {
    const bad = await request(app).get('/api/deployments/123').set('Authorization', `Bearer ${token}`);
    expect(bad.status).toBe(400);
    const missing = await request(app).get(`/api/deployments/${new mongoose.Types.ObjectId()}`).set('Authorization', `Bearer ${token}`);
    expect(missing.status).toBe(404);
  });

  test("a user cannot see another user's deployments", async () => {
    const other = await request(app).post('/api/auth/register').send({ name: 'Other', email: 'other@test.com', password: 'secret123' });
    const res = await request(app).get(`/api/deployments/${id}`).set('Authorization', `Bearer ${other.body.token}`);
    expect(res.status).toBe(404);
  });

  test('deletes a deployment', async () => {
    const res = await request(app).delete(`/api/deployments/${id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
