import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/User.js';
import { register, login, logout, getMe } from '../src/controllers/authController.js';
import { AUTH_COOKIE_NAME } from '../src/utils/jwt.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-fitzone-secret-key-at-least-32-chars';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    cookies: [],
    clearedCookies: [],
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    },
    clearCookie(name, options) {
      this.clearedCookies.push({ name, options });
      return this;
    },
  };
  return res;
}

test('register creates user with forced role "user" even if role "admin" is supplied', async (t) => {
  const origFindOne = User.findOne;
  const origCreate = User.create;
  t.after(() => {
    User.findOne = origFindOne;
    User.create = origCreate;
  });

  let createdInput = null;
  User.findOne = async () => null;
  User.create = async (doc) => {
    createdInput = doc;
    return {
      _id: '507f1f77bcf86cd799439011',
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      role: doc.role,
      isActive: true,
      createdAt: new Date('2026-12-09T00:00:00Z'),
      updatedAt: new Date('2026-12-09T00:00:00Z'),
    };
  };

  const req = {
    body: {
      name: 'Aarav Sharma',
      email: 'AARAV@fitzone.in',
      phone: '+91 98765 43210',
      password: 'Password1!',
      confirmPassword: 'Password1!',
      role: 'admin',
    },
  };
  const res = createMockRes();

  await register(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
  assert.equal(createdInput.role, 'user');
  assert.equal(res.body.data.user.role, 'user');
  assert.equal(res.body.data.user.email, 'aarav@fitzone.in');
  assert.equal(res.body.data.user.password, undefined);
  assert.equal(res.cookies.length, 1);
  assert.equal(res.cookies[0].name, AUTH_COOKIE_NAME);
  assert.equal(res.cookies[0].options.httpOnly, true);
});

test('register returns 409 when email already exists', async (t) => {
  const origFindOne = User.findOne;
  t.after(() => {
    User.findOne = origFindOne;
  });

  User.findOne = async () => ({ _id: 'existing-id', email: 'aarav@fitzone.in' });

  const req = {
    body: {
      name: 'Aarav Sharma',
      email: 'aarav@fitzone.in',
      phone: '9876543210',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    },
  };
  const res = createMockRes();

  await register(req, res, (err) => {
    throw err;
  });

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(res.body.errors[0].field, 'email');
});

test('register rejects weak password, invalid phone, and NoSQL operator payloads with 400', async () => {
  const weakReq = {
    body: {
      name: 'Aarav',
      email: 'aarav@fitzone.in',
      phone: '123',
      password: 'short',
      confirmPassword: 'nope',
    },
  };
  const weakRes = createMockRes();
  await register(weakReq, weakRes, (err) => {
    throw err;
  });

  assert.equal(weakRes.statusCode, 400);
  assert.equal(weakRes.body.success, false);
  assert.ok(weakRes.body.errors.some((e) => e.field === 'phone'));
  assert.ok(weakRes.body.errors.some((e) => e.field === 'password'));
  assert.ok(weakRes.body.errors.some((e) => e.field === 'confirmPassword'));

  const nosqlReq = {
    body: {
      name: 'Aarav',
      email: { $ne: '' },
      phone: '9876543210',
      password: 'Password1!',
    },
  };
  const nosqlRes = createMockRes();
  await register(nosqlReq, nosqlRes, (err) => {
    throw err;
  });

  assert.equal(nosqlRes.statusCode, 400);
  assert.equal(nosqlRes.body.success, false);
});

test('login sets persistent cookie by default and session cookie when rememberMe is false', async (t) => {
  const origFindOne = User.findOne;
  t.after(() => {
    User.findOne = origFindOne;
  });

  User.findOne = () => ({
    select: async () => ({
      _id: '507f1f77bcf86cd799439011',
      name: 'Aarav Sharma',
      email: 'aarav@fitzone.in',
      phone: '9876543210',
      role: 'user',
      isActive: true,
      comparePassword: async (pw) => pw === 'Password1!',
    }),
  });

  const persistentRes = createMockRes();
  await login(
    { body: { email: 'aarav@fitzone.in', password: 'Password1!', rememberMe: true } },
    persistentRes,
    (err) => {
      throw err;
    }
  );

  assert.equal(persistentRes.statusCode, 200);
  assert.equal(typeof persistentRes.cookies[0].options.maxAge, 'number');

  const sessionRes = createMockRes();
  await login(
    { body: { email: 'aarav@fitzone.in', password: 'Password1!', rememberMe: false } },
    sessionRes,
    (err) => {
      throw err;
    }
  );

  assert.equal(sessionRes.statusCode, 200);
  assert.equal(sessionRes.cookies[0].options.maxAge, undefined);
});

test('login returns 401 on invalid password and 403 on deactivated account', async (t) => {
  const origFindOne = User.findOne;
  t.after(() => {
    User.findOne = origFindOne;
  });

  User.findOne = () => ({
    select: async () => ({
      _id: '507f1f77bcf86cd799439011',
      isActive: true,
      comparePassword: async () => false,
    }),
  });

  const invalidRes = createMockRes();
  await login(
    { body: { email: 'aarav@fitzone.in', password: 'wrong-password' } },
    invalidRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(invalidRes.statusCode, 401);

  User.findOne = () => ({
    select: async () => ({
      _id: '507f1f77bcf86cd799439011',
      isActive: false,
      comparePassword: async () => true,
    }),
  });

  const blockedRes = createMockRes();
  await login(
    { body: { email: 'aarav@fitzone.in', password: 'Password1!' } },
    blockedRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(blockedRes.statusCode, 403);
});

test('logout clears auth cookie and getMe returns sanitized user', () => {
  const logoutRes = createMockRes();
  logout({}, logoutRes);
  assert.equal(logoutRes.statusCode, 200);
  assert.equal(logoutRes.clearedCookies[0].name, AUTH_COOKIE_NAME);

  const meRes = createMockRes();
  getMe(
    {
      user: {
        _id: '507f1f77bcf86cd799439011',
        name: 'Aarav Sharma',
        email: 'aarav@fitzone.in',
        phone: '9876543210',
        role: 'user',
        isActive: true,
      },
    },
    meRes
  );
  assert.equal(meRes.statusCode, 200);
  assert.equal(meRes.body.data.user.email, 'aarav@fitzone.in');
  assert.equal(meRes.body.data.user.password, undefined);
});
