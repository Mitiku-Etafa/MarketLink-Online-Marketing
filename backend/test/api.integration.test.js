const { after, before, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const queryCalls = [];
const transactionCalls = [];
const users = {
    1: { id: 1, name: 'Buyer', email: 'buyer@example.test', role: 'customer' },
    2: { id: 2, name: 'Seller', email: 'seller@example.test', role: 'both' },
    3: { id: 3, name: 'Admin', email: 'admin@example.test', role: 'admin' }
};
const product = {
    id: 501,
    name: 'Test Product',
    description: 'API test fixture',
    price: 25,
    category_id: 4,
    stock: 8,
    seller_id: 2
};

const db = {
    query: async (sql, params = []) => {
        queryCalls.push({ sql, params });

        if (sql.startsWith('SELECT id, name, email, role FROM users WHERE id = ?')) {
            const user = users[params[0]];
            return [user ? [user] : [], []];
        }
        if (sql.startsWith('SELECT p.*, c.name as category_name FROM products p')) {
            if (sql.includes('WHERE p.id = ?')) {
                return [params[0] === '404' ? [] : [product], []];
            }
            return [[product], []];
        }
        if (sql.startsWith('INSERT INTO products')) {
            return [{ insertId: product.id }, []];
        }
        if (sql.startsWith('SELECT * FROM products WHERE id = ?')) {
            return [[product], []];
        }
        if (sql.startsWith('SELECT * FROM orders WHERE id = ? AND user_id = ?')) {
            return [[], []];
        }
        if (sql.includes('COUNT(*) as productCount')) {
            return [[{ productCount: 1 }], []];
        }
        if (sql.includes('COUNT(DISTINCT oi.order_id) as totalOrders')) {
            return [[{ totalOrders: 2, totalRevenue: 50, itemsSold: 2 }], []];
        }
        if (sql.includes('SUM(total_amount) as totalRevenue')) {
            return [[{ totalRevenue: 50, totalOrders: 2 }], []];
        }
        if (sql.includes('COUNT(*) as totalUsers')) {
            return [[{ totalUsers: 3 }], []];
        }
        if (sql.includes('COUNT(*) as totalProducts')) {
            return [[{ totalProducts: 1 }], []];
        }
        if (sql.includes('COUNT(DISTINCT seller_id) as activeSellers')) {
            return [[{ activeSellers: 1 }], []];
        }
        return [[], []];
    },
    getConnection: async () => ({
        beginTransaction: async () => transactionCalls.push('begin'),
        commit: async () => transactionCalls.push('commit'),
        rollback: async () => transactionCalls.push('rollback'),
        release: () => transactionCalls.push('release'),
        query: async (sql, params = []) => {
            queryCalls.push({ sql, params });
            if (sql.startsWith('INSERT INTO orders')) {
                return [{ insertId: 901 }, []];
            }
            return [{ affectedRows: 1 }, []];
        }
    })
};

process.env.JWT_SECRET = 'marketlink-api-integration-test-secret';
const dbPath = require.resolve('../config/db');
require.cache[dbPath] = {
    id: dbPath,
    filename: dbPath,
    loaded: true,
    exports: db
};

const app = require('../server');
let server;
let baseUrl;

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '5m' });

const request = async (path, { method = 'GET', token, body } = {}) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    return fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    });
};

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
});

beforeEach(() => {
    queryCalls.length = 0;
    transactionCalls.length = 0;
});

test('public product listing supports filters and missing products return 404', async () => {
    const response = await request('/api/products?q=wireless&sortBy=price-low');
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [product]);
    assert.deepEqual(queryCalls[0].params, ['%wireless%', '%wireless%', '%wireless%']);

    const missingResponse = await request('/api/products/404');
    assert.equal(missingResponse.status, 404);
    assert.deepEqual(await missingResponse.json(), { message: 'Product not found' });
});

test('product creation requires seller access and records the authenticated seller', async () => {
    const body = {
        name: 'Created Product',
        description: 'Seller-owned item',
        price: 25,
        category_id: 4,
        stock: 8
    };

    const anonymousResponse = await request('/api/products', { method: 'POST', body });
    assert.equal(anonymousResponse.status, 401);

    const buyerResponse = await request('/api/products', {
        method: 'POST',
        token: tokenFor(1),
        body
    });
    assert.equal(buyerResponse.status, 403);

    const sellerResponse = await request('/api/products', {
        method: 'POST',
        token: tokenFor(2),
        body
    });
    assert.equal(sellerResponse.status, 201);
    assert.equal((await sellerResponse.json()).seller_id, product.seller_id);

    const insert = queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO products'));
    assert.equal(insert.params[6], 2);
});

test('order creation is authenticated and performs its writes in a transaction', async () => {
    const body = {
        orderItems: [{ id: product.id, quantity: 2, price: product.price }],
        shippingAddress: '123 Test Street',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Testland',
        phone: '5550100',
        paymentMethod: 'card',
        totalAmount: 50
    };

    const anonymousResponse = await request('/api/orders', { method: 'POST', body });
    assert.equal(anonymousResponse.status, 401);

    const response = await request('/api/orders', {
        method: 'POST',
        token: tokenFor(1),
        body
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
        message: 'Order created successfully',
        orderId: 901
    });
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('INSERT INTO order_items')), true);
});

test('order details are scoped to the authenticated buyer', async () => {
    const response = await request('/api/orders/901', { token: tokenFor(1) });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { message: 'Order not found' });

    const lookup = queryCalls.find(({ sql }) => sql.startsWith('SELECT * FROM orders WHERE id = ? AND user_id = ?'));
    assert.deepEqual(lookup.params, ['901', 1]);
});

test('seller and admin statistics require the corresponding role', async () => {
    const buyerStatsResponse = await request('/api/orders/seller/stats', { token: tokenFor(1) });
    assert.equal(buyerStatsResponse.status, 403);

    const sellerStatsResponse = await request('/api/orders/seller/stats', { token: tokenFor(2) });
    assert.equal(sellerStatsResponse.status, 200);
    assert.equal((await sellerStatsResponse.json()).activeProducts, 1);

    const buyerOrdersResponse = await request('/api/orders/seller', { token: tokenFor(1) });
    assert.equal(buyerOrdersResponse.status, 403);

    const sellerOrdersResponse = await request('/api/orders/seller', { token: tokenFor(2) });
    assert.equal(sellerOrdersResponse.status, 200);

    const sellerAdminStatsResponse = await request('/api/orders/admin/stats', { token: tokenFor(2) });
    assert.equal(sellerAdminStatsResponse.status, 403);

    const adminStatsResponse = await request('/api/orders/admin/stats', { token: tokenFor(3) });
    assert.equal(adminStatsResponse.status, 200);
    assert.equal((await adminStatsResponse.json()).totalOrders, 2);
});
