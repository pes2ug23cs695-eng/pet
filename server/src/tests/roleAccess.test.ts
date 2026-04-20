import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Express } from 'express';

let mongod: MongoMemoryServer;
let app: Express;
let UserModel: any;
let PetModel: any;
let connectDb: any;

type Role = 'adopter' | 'staff' | 'volunteer' | 'admin' | 'vet';

async function seedUser(params: { name: string; email: string; role: Role; approved?: boolean }) {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  await UserModel.create({
    ...params,
    approved: params.approved ?? true,
    passwordHash
  });
}

async function loginAs(email: string) {
  const res = await request(app).post('/auth/login').send({ email, password: 'Password123!' });
  assert.equal(res.status, 200);
  assert.equal(typeof res.body.accessToken, 'string');
  return res.body.accessToken as string;
}

before(async () => {
  mongod = await MongoMemoryServer.create();

  process.env.MONGO_URI = mongod.getUri();
  process.env.JWT_SECRET = 'integration-tests-secret-123456789';
  process.env.JWT_REFRESH_SECRET = 'integration-refresh-secret-123456789';
  process.env.PORT = '4010';
  process.env.CLIENT_URL = 'http://localhost:5002';

  ({ connectDb } = await import('../config/db.js'));
  ({ UserModel } = await import('../models/User.js'));
  ({ PetModel } = await import('../models/Pet.js'));
  const { createApp } = await import('../app.js');

  await connectDb();
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  if (!mongoose.connection.db) {
    throw new Error('Database connection is not ready');
  }
  await mongoose.connection.db.dropDatabase();

  await Promise.all([
    seedUser({ name: 'Ava Adopter', email: 'adopter@example.com', role: 'adopter', approved: true }),
    seedUser({ name: 'Sam Staff', email: 'staff@example.com', role: 'staff', approved: true }),
    seedUser({ name: 'Andy Admin', email: 'admin@example.com', role: 'admin', approved: true }),
    seedUser({ name: 'Val Vet', email: 'vet@example.com', role: 'vet', approved: true }),
    seedUser({ name: 'Vera Volunteer', email: 'volunteer@example.com', role: 'volunteer', approved: true })
  ]);

  await PetModel.create({
    name: 'Mochi',
    petType: 'Dog',
    breed: 'Shiba Inu',
    age: 2,
    gender: 'Female',
    state: 'Karnataka',
    city: 'Bengaluru',
    status: 'Available',
    images: []
  });
});

describe('Role-based access control', () => {
  it('blocks adopter from creating pets but allows staff', async () => {
    const adopterToken = await loginAs('adopter@example.com');

    const blocked = await request(app)
      .post('/pets')
      .set('Authorization', `Bearer ${adopterToken}`)
      .send({ name: 'Blocked', breed: 'Mixed', age: 1, gender: 'Male' });

    assert.equal(blocked.status, 403);

    const staffToken = await loginAs('staff@example.com');

    const created = await request(app)
      .post('/pets')
      .set('Authorization', `Bearer ${staffToken}`)
      .field('name', 'Buddy')
      .field('petType', 'Dog')
      .field('breed', 'Mixed')
      .field('age', '3')
      .field('gender', 'Male')
      .field('state', 'Karnataka')
      .field('city', 'Bengaluru')
      .field('status', 'Available');

    assert.equal(created.status, 201);
    assert.equal(created.body.name, 'Buddy');
  });

  it('allows admin dashboard access and blocks staff on admin routes', async () => {
    const staffToken = await loginAs('staff@example.com');
    const blocked = await request(app).get('/admin/users').set('Authorization', `Bearer ${staffToken}`);
    assert.equal(blocked.status, 403);

    const adminToken = await loginAs('admin@example.com');
    const allowed = await request(app).get('/admin/users').set('Authorization', `Bearer ${adminToken}`);
    assert.equal(allowed.status, 200);
    assert.ok(Array.isArray(allowed.body));
    assert.ok(allowed.body.length >= 5);
  });

  it('allows vet treatment updates and blocks adopter from vet-only route', async () => {
    const pet = await PetModel.findOne({ name: 'Mochi' }).lean();
    assert.ok(pet?._id);

    const adopterToken = await loginAs('adopter@example.com');
    const blocked = await request(app)
      .post('/treatments')
      .set('Authorization', `Bearer ${adopterToken}`)
      .send({ petId: String(pet._id), treatment: 'Antibiotics' });

    assert.equal(blocked.status, 403);

    const vetToken = await loginAs('vet@example.com');
    const allowed = await request(app)
      .post('/treatments')
      .set('Authorization', `Bearer ${vetToken}`)
      .send({ petId: String(pet._id), treatment: 'Antibiotics' });

    assert.equal(allowed.status, 201);
    assert.ok(Array.isArray(allowed.body.treatments));
    assert.ok(allowed.body.treatments.includes('Antibiotics'));
  });

  it('allows volunteer shift access only for volunteers', async () => {
    const adopterToken = await loginAs('adopter@example.com');
    const blocked = await request(app).get('/volunteer/shifts').set('Authorization', `Bearer ${adopterToken}`);
    assert.equal(blocked.status, 403);

    const volunteerToken = await loginAs('volunteer@example.com');
    const allowed = await request(app).get('/volunteer/shifts').set('Authorization', `Bearer ${volunteerToken}`);
    assert.equal(allowed.status, 200);
    assert.ok(Array.isArray(allowed.body));
  });
});
