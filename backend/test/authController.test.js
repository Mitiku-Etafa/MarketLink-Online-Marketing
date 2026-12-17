const { beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');

const queryCalls = [];
const sentEmails = [];
const transactionCalls = [];
let resetRows;

const defaultQuery = async (sql, params = []) => {
    queryCalls.push({ sql, params });
    if (sql.startsWith('SELECT * FROM users WHERE email = ?')) {
        return [[{ id: 7, name: 'Test Buyer', email: 'buyer@example.test' }]];
    }
    if (sql.includes('FROM password_resets')) {
        return [[{ id: 12 }]];
    }
    return [{ affectedRows: 1 }];
};

const db = {
    query: defaultQuery,
    getConnection: async () => ({
        beginTransaction: async () => transactionCalls.push('begin'),
        commit: async () => transactionCalls.push('commit'),
        rollback: async () => transactionCalls.push('rollback'),
        release: () => transactionCalls.push('release'),
        query: async (sql, params = []) => {
            queryCalls.push({ sql, params });
            if (sql.includes('FROM password_resets') && sql.includes('FOR UPDATE')) {
                return [resetRows];
            }
            return [{ affectedRows: 1 }];
        }
    })
};

const dbPath = require.resolve('../config/db');
const emailPath = require.resolve('../utils/sendEmail');
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: db };
require.cache[emailPath] = {
    id: emailPath,
    filename: emailPath,
    loaded: true,
    exports: async (options) => sentEmails.push(options)
};

const { registerUser, verifyEmail, resendVerificationEmail, googleAuth, forgotPassword, verifyResetCode, resetPassword } =
    require('../controllers/authController');
const { authorize } = require('../middleware/authMiddleware');
const normalizeRole = require('../utils/roles');

const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

beforeEach(() => {
    queryCalls.length = 0;
    sentEmails.length = 0;
    transactionCalls.length = 0;
    resetRows = [{ id: 12 }];
    db.query = defaultQuery;
});

test('normalizes frontend buyer role names and rejects privileged unknown roles', () => {
    assert.equal(normalizeRole('customer'), 'user');
    assert.equal(normalizeRole('buyer'), 'user');
    assert.equal(normalizeRole('seller'), 'seller');
    assert.equal(normalizeRole('both'), 'both');
    assert.equal(normalizeRole('admin'), 'admin');
    assert.equal(normalizeRole('superuser'), null);
});

test('registration rejects an admin role before querying or writing', async () => {
    const res = makeResponse();

    await registerUser({
        body: { name: 'Test', email: 'test@example.test', password: 'password123', role: 'admin' }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(queryCalls.length, 0);
});

test('registration stores a customer account as a buyer role', async () => {
    const res = makeResponse();
    db.query = async (sql, params = []) => {
        queryCalls.push({ sql, params });
        if (sql.startsWith('SELECT * FROM users WHERE email = ?')) return [[]];
        if (sql.startsWith('INSERT INTO users')) return [{ insertId: 7 }];
        return [[], []];
    };

    await registerUser({
        body: { name: 'Test Buyer', email: 'buyer@example.test', password: 'password123', role: 'customer' }
    }, res);

    const insert = queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO users'));
    assert.equal(res.statusCode, 201);
    assert.equal(insert.params[3], 'user');
    assert.match(sentEmails[0].html, /\/verify-email\?token=/);
});

test('email verification activates the matching account and consumes its token', async () => {
    const res = makeResponse();
    db.query = async (sql, params = []) => {
        queryCalls.push({ sql, params });
        if (sql.startsWith('SELECT * FROM users WHERE verification_token = ?')) {
            return [[{ id: 7, email: 'buyer@example.test', is_verified: 0 }], []];
        }
        return [{ affectedRows: 1 }, []];
    };

    await verifyEmail({ params: { token: 'valid-token' } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.match(res.body.message, /verified/i);
    assert.deepEqual(queryCalls.at(-1).params, [7]);
});

test('email verification rejects invalid or already-used tokens', async () => {
    const res = makeResponse();
    db.query = async () => [[], []];

    await verifyEmail({ params: { token: 'invalid-token' } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
});

test('resending verification emails rotates the token and emails a frontend verification link', async () => {
    const res = makeResponse();
    db.query = async (sql, params = []) => {
        queryCalls.push({ sql, params });
        if (sql.startsWith('SELECT id, email, is_verified')) {
            return [[{ id: 7, email: 'buyer@example.test', is_verified: 0 }], []];
        }
        return [{ affectedRows: 1 }, []];
    };
    process.env.FRONTEND_URL = 'https://marketlink.example.test/';

    await resendVerificationEmail({ body: { email: ' Buyer@Example.Test ' } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(queryCalls[0].params[0], 'buyer@example.test');
    assert.equal(queryCalls[1].params[1], 7);
    assert.match(sentEmails[0].html, /https:\/\/marketlink\.example\.test\/verify-email\?token=/);
    delete process.env.FRONTEND_URL;
});

test('Google registration rejects requested admin privileges', async () => {
    const res = makeResponse();

    await googleAuth({ body: { email: 'test@example.test', role: 'admin' } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(queryCalls.length, 0);
});

test('combined buyer/seller accounts are authorized for seller routes', () => {
    let nextCalled = false;
    const res = makeResponse();
    authorize('seller', 'admin')({ user: { role: 'both' } }, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});

test('combined buyer/seller accounts are not authorized for admin-only routes', () => {
    let nextCalled = false;
    const res = makeResponse();
    authorize('admin')({ user: { role: 'both' } }, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});

test('password reset stores a hash instead of the emailed code', async () => {
    const res = makeResponse();

    await forgotPassword({ body: { email: 'buyer@example.test' } }, res);

    const insert = queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO password_resets'));
    const resetCode = sentEmails[0].message.match(/\b\d{6}\b/)[0];
    const expectedHash = crypto.createHash('sha256').update(resetCode).digest('hex');

    assert.equal(res.statusCode, 200);
    assert.equal(insert.params[1], expectedHash);
    assert.notEqual(insert.params[1], resetCode);
});

test('reset-code verification queries using the hashed submitted code', async () => {
    const res = makeResponse();

    await verifyResetCode({
        body: { email: 'buyer@example.test', code: '123456' }
    }, res);

    const lookup = queryCalls.find(({ sql }) => sql.includes('FROM password_resets'));
    assert.equal(lookup.params[1], crypto.createHash('sha256').update('123456').digest('hex'));
});

test('password reset hashes the submitted password and consumes its code transactionally', async () => {
    const res = makeResponse();

    await resetPassword({
        body: { email: 'buyer@example.test', code: '123456', newPassword: 'new-password' }
    }, res);

    const resetLookup = queryCalls.find(({ sql }) => sql.includes('FOR UPDATE'));
    const passwordUpdate = queryCalls.find(({ sql }) => sql.startsWith('UPDATE users SET password'));
    assert.equal(resetLookup.params[1], crypto.createHash('sha256').update('123456').digest('hex'));
    assert.equal(await bcrypt.compare('new-password', passwordUpdate.params[0]), true);
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('UPDATE password_resets SET used = 1 WHERE id = ?')), true);
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    assert.equal(res.body.success, true);
});

test('invalid reset codes do not update the password and roll back', async () => {
    resetRows = [];
    const res = makeResponse();

    await resetPassword({
        body: { email: 'buyer@example.test', code: '123456', newPassword: 'new-password' }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('UPDATE users SET password')), false);
    assert.deepEqual(transactionCalls, ['begin', 'rollback', 'release']);
});
