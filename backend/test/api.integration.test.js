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
const publishedFaq = {
    id: 21,
    content_type: 'faq',
    slug: 'published-question',
    category: 'account',
    title: 'Published question?',
    body: 'Published answer.',
    keywords: null,
    sort_order: 1
};
const cartRow = {
    id: 501,
    name: 'Test Product',
    description: 'API test fixture',
    price: '25.00',
    image: 'https://images.example.test/product.jpg',
    stock: 8,
    category: 'Home & Garden',
    quantity: 2,
    created_at: '2026-01-01T00:00:00.000Z'
};
const wishlistRow = {
    id: 501,
    name: 'Test Product',
    price: '25.00',
    image: 'https://images.example.test/product.jpg',
    stock: 8,
    addedDate: '2026-01-01'
};

const db = {
    query: async (sql, params = []) => {
        queryCalls.push({ sql, params });

        if (sql.startsWith('SELECT id, name, email, role FROM users WHERE id = ?')) {
            const user = users[params[0]];
            return [user ? [user] : [], []];
        }
        if (sql.startsWith('SELECT id, name, avatar, bio, created_at FROM users WHERE id = ? AND role IN')) {
            return [params[0] === 2 ? [{
                id: 2,
                name: 'Seller',
                avatar: null,
                bio: 'Seller profile',
                created_at: '2026-01-01T00:00:00.000Z'
            }] : [], []];
        }
        if (sql.includes('FROM users u') && sql.includes("WHERE u.role IN ('seller', 'both')")) {
            return [[{
                id: 2,
                name: 'Seller',
                avatar: null,
                bio: 'Seller profile',
                created_at: '2026-01-01T00:00:00.000Z',
                product_count: 1,
                items_sold: 2
            }], []];
        }
        if (sql.startsWith('SELECT c.*')) {
            return [[{
                id: 4,
                name: 'Home & Garden',
                slug: 'home-garden',
                image_url: 'https://images.example.test/home.jpg',
                product_count: 1
            }], []];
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
        if (sql.includes('FROM site_content') && sql.includes("status = 'published'")) {
            return [[publishedFaq], []];
        }
        if (sql.includes('FROM site_content') && sql.includes('published_at')) {
            return [[{ ...publishedFaq, status: 'draft', published_at: null }], []];
        }
        if (sql.startsWith('SELECT id FROM site_content WHERE id = ?')) {
            return [params[0] === 21 ? [{ id: 21 }] : [], []];
        }
        if (sql.includes('FROM cart_items ci')) {
            return [[cartRow], []];
        }
        if (sql.includes('FROM wishlist_items wi')) {
            return [[wishlistRow], []];
        }
        if (sql.includes('FROM user_addresses WHERE user_id = ? ORDER BY')) {
            return [[{
                id: 700,
                label: 'Home',
                full_name: 'Buyer Example',
                phone: '5550100',
                street_address: '10 Test Road',
                apartment: null,
                city: 'Test City',
                state: 'TS',
                zip_code: '12345',
                country: 'Testland',
                is_default: 1
            }], []];
        }
        if (sql.startsWith('SELECT id FROM products WHERE id = ?')) {
            return [params[0] === product.id ? [{ id: product.id }] : [], []];
        }
        if (sql.startsWith('UPDATE site_content')) {
            return [{ affectedRows: 1 }, []];
        }
        if (sql.startsWith('INSERT INTO support_messages')) {
            return [{ insertId: 1601 }, []];
        }
        if (sql.includes('FROM support_messages')) {
            return [[{
                id: 1601,
                name: 'Test Sender',
                email: 'sender@example.test',
                subject: 'Test request',
                message: 'Please help.',
                status: 'open',
                created_at: '2026-01-01T00:00:00.000Z'
            }], []];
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
            if (sql.startsWith('SELECT id, stock FROM products WHERE id = ? FOR UPDATE')) {
                return [[{ id: product.id, stock: product.stock }], []];
            }
            if (sql.startsWith('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ? FOR UPDATE')) {
                return [[], []];
            }
            if (sql.startsWith('SELECT id FROM user_addresses WHERE user_id = ? FOR UPDATE')) {
                return [[], []];
            }
            if (sql.startsWith('SELECT id, is_default FROM user_addresses WHERE id = ? AND user_id = ? FOR UPDATE')) {
                return [[{ id: params[0], is_default: 1 }], []];
            }
            if (sql.startsWith('INSERT INTO cart_items')) {
                return [{ affectedRows: 1 }, []];
            }
            if (sql.startsWith('INSERT INTO user_addresses')) {
                return [{ insertId: 700 }, []];
            }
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

test('category listing returns database-backed product counts', async () => {
    const response = await request('/api/products/categories');

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [{
        id: 4,
        name: 'Home & Garden',
        slug: 'home-garden',
        image_url: 'https://images.example.test/home.jpg',
        product_count: 1
    }]);
});

test('public seller pages return only real seller profiles and seller-owned products', async () => {
    const listResponse = await request('/api/sellers');
    assert.equal(listResponse.status, 200);
    assert.equal((await listResponse.json())[0].id, 2);

    const storeResponse = await request('/api/sellers/2');
    assert.equal(storeResponse.status, 200);
    const store = await storeResponse.json();
    assert.equal(store.seller.name, 'Seller');
    assert.deepEqual(store.products, [product]);
    assert.deepEqual(queryCalls.find(({ sql }) => sql.startsWith('SELECT p.*, c.name as category_name FROM products p') && sql.includes('p.seller_id')).params, [2]);

    const invalidResponse = await request('/api/sellers/not-an-id');
    assert.equal(invalidResponse.status, 400);
    const missingResponse = await request('/api/sellers/1');
    assert.equal(missingResponse.status, 404);
});

test('public content only queries published entries of the requested type', async () => {
    const response = await request('/api/content?type=faq');

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [publishedFaq]);
    assert.match(queryCalls[0].sql, /status = 'published'/);
    assert.deepEqual(queryCalls[0].params, ['faq']);

    const invalidTypeResponse = await request('/api/content?type=unknown');
    assert.equal(invalidTypeResponse.status, 400);
});

test('draft content is available only through the admin endpoint', async () => {
    const anonymousResponse = await request('/api/content/admin?status=draft');
    assert.equal(anonymousResponse.status, 401);

    const buyerResponse = await request('/api/content/admin?status=draft', {
        token: tokenFor(1)
    });
    assert.equal(buyerResponse.status, 403);

    const adminResponse = await request('/api/content/admin?status=draft', {
        token: tokenFor(3)
    });
    assert.equal(adminResponse.status, 200);
    assert.equal((await adminResponse.json())[0].status, 'draft');
});

test('admin can update draft content', async () => {
    const response = await request('/api/content/admin/21', {
        method: 'PUT',
        token: tokenFor(3),
        body: {
            title: 'Reviewed question?',
            category: 'account',
            body: 'Reviewed answer.',
            keywords: 'account',
            status: 'draft',
            sort_order: 1
        }
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { message: 'Content updated successfully' });
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('UPDATE site_content')), true);
});

test('cart and wishlist reads are authenticated and scoped to the current user', async () => {
    const anonymousCartResponse = await request('/api/cart');
    assert.equal(anonymousCartResponse.status, 401);

    const cartResponse = await request('/api/cart', { token: tokenFor(1) });
    assert.equal(cartResponse.status, 200);
    assert.deepEqual(await cartResponse.json(), [{
        ...cartRow,
        price: 25,
        stock: 8,
        quantity: 2,
        inStock: true
    }]);
    assert.deepEqual(queryCalls.find(({ sql }) => sql.includes('FROM cart_items ci')).params, [1]);

    const wishlistResponse = await request('/api/wishlist', { token: tokenFor(1) });
    assert.equal(wishlistResponse.status, 200);
    assert.deepEqual(await wishlistResponse.json(), [{
        ...wishlistRow,
        price: 25,
        stock: 8,
        inStock: true
    }]);
    assert.deepEqual(queryCalls.find(({ sql }) => sql.includes('FROM wishlist_items wi')).params, [1]);
});

test('saved addresses require authentication and are scoped to the current user', async () => {
    const anonymousResponse = await request('/api/addresses');
    assert.equal(anonymousResponse.status, 401);

    const response = await request('/api/addresses', { token: tokenFor(1) });
    assert.equal(response.status, 200);
    const addresses = await response.json();
    assert.equal(addresses[0].id, 700);
    assert.deepEqual(queryCalls.find(({ sql }) => sql.includes('FROM user_addresses WHERE user_id = ? ORDER BY')).params, [1]);
});

test('saved address creation validates fields and persists under the authenticated user', async () => {
    const invalidResponse = await request('/api/addresses', {
        method: 'POST',
        token: tokenFor(1),
        body: { fullName: 'Buyer Example' }
    });
    assert.equal(invalidResponse.status, 400);
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('INSERT INTO user_addresses')), false);

    const response = await request('/api/addresses', {
        method: 'POST',
        token: tokenFor(1),
        body: {
            label: 'Home',
            fullName: ' Buyer Example ',
            phone: '5550100',
            streetAddress: ' 10 Test Road ',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Testland'
        }
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { message: 'Address saved', addressId: 700 });
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    const insert = queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO user_addresses'));
    assert.equal(insert.params[0], 1);
    assert.equal(insert.params[2], 'Buyer Example');
    assert.equal(insert.params[4], '10 Test Road');
});

test('saved address updates and deletions are scoped to the authenticated user', async () => {
    const body = {
        label: 'Work',
        fullName: 'Buyer Example',
        phone: '5550100',
        streetAddress: '20 Test Road',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Testland',
        isDefault: true
    };
    const updateResponse = await request('/api/addresses/700', {
        method: 'PUT',
        token: tokenFor(1),
        body
    });
    assert.equal(updateResponse.status, 200);
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    const update = queryCalls.find(({ sql }) => sql.startsWith('UPDATE user_addresses SET label'));
    assert.equal(update.params[update.params.length - 1], 1);
    assert.equal(update.params[update.params.length - 2], '700');

    transactionCalls.length = 0;
    queryCalls.length = 0;
    const deleteResponse = await request('/api/addresses/700', {
        method: 'DELETE',
        token: tokenFor(1)
    });
    assert.equal(deleteResponse.status, 200);
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    const deletion = queryCalls.find(({ sql }) => sql.startsWith('DELETE FROM user_addresses'));
    assert.deepEqual(deletion.params, ['700', 1]);
});

test('cart additions validate stock and write against the authenticated user', async () => {
    const response = await request('/api/cart/items', {
        method: 'POST',
        token: tokenFor(1),
        body: { productId: product.id, quantity: 2 }
    });

    assert.equal(response.status, 201);
    assert.deepEqual(transactionCalls, ['begin', 'commit', 'release']);
    assert.deepEqual(queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO cart_items')).params, [1, product.id, 2]);

    const overStockResponse = await request('/api/cart/items', {
        method: 'POST',
        token: tokenFor(1),
        body: { productId: product.id, quantity: 99 }
    });
    assert.equal(overStockResponse.status, 409);
    assert.deepEqual(transactionCalls.slice(-3), ['begin', 'rollback', 'release']);
});

test('support requests are validated, stored, and visible only to admins', async () => {
    const invalidResponse = await request('/api/support/contact', {
        method: 'POST',
        body: { name: 'Test Sender', email: 'bad-email', subject: 'Help', message: 'Please help.' }
    });
    assert.equal(invalidResponse.status, 400);
    assert.equal(queryCalls.some(({ sql }) => sql.startsWith('INSERT INTO support_messages')), false);

    const response = await request('/api/support/contact', {
        method: 'POST',
        body: {
            name: ' Test Sender ',
            email: 'SENDER@example.test',
            subject: ' Test request ',
            message: ' Please help. '
        }
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { message: 'Support request received', ticketId: 1601 });
    assert.deepEqual(queryCalls.find(({ sql }) => sql.startsWith('INSERT INTO support_messages')).params, [
        'Test Sender',
        'sender@example.test',
        'Test request',
        'Please help.'
    ]);

    const buyerResponse = await request('/api/support/admin/messages', { token: tokenFor(1) });
    assert.equal(buyerResponse.status, 403);
    const adminResponse = await request('/api/support/admin/messages', { token: tokenFor(3) });
    assert.equal(adminResponse.status, 200);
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
