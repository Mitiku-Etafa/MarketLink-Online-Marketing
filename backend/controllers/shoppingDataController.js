const db = require('../config/db');

const httpError = (status, message) => Object.assign(new Error(message), { status });
const productIdFrom = (value) => {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const withTransaction = async (operation) => {
    const connection = await db.getConnection();
    let active = false;
    try {
        await connection.beginTransaction();
        active = true;
        const result = await operation(connection);
        await connection.commit();
        active = false;
        return result;
    } catch (error) {
        if (active) await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const sendError = (res, error, context) => {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error(`${context}:`, error);
    return res.status(500).json({ message: 'Unable to update shopping data' });
};

const getAvailableProduct = async (connection, productId) => {
    const [products] = await connection.query(
        'SELECT id, stock FROM products WHERE id = ? FOR UPDATE',
        [productId]
    );
    if (products.length === 0) throw httpError(404, 'Product not found');
    return { stock: Number(products[0].stock) || 0 };
};

const getCart = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT p.id, p.name, p.description, p.price, p.image_url AS image, p.stock,
                    c.name AS category, ci.quantity, ci.created_at
             FROM cart_items ci
             JOIN products p ON p.id = ci.product_id
             LEFT JOIN categories c ON c.id = p.category_id
             WHERE ci.user_id = ?
             ORDER BY ci.created_at ASC, p.id ASC`,
            [req.user.id]
        );
        res.json(rows.map(row => ({
            ...row,
            price: Number(row.price),
            stock: Number(row.stock),
            quantity: Number(row.quantity),
            inStock: Number(row.stock) > 0
        })));
    } catch (error) {
        console.error('Failed to fetch cart:', error);
        res.status(500).json({ message: 'Unable to load cart' });
    }
};

const addCartItem = async (req, res) => {
    const productId = productIdFrom(req.body?.productId);
    const quantity = Number(req.body?.quantity ?? 1);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).json({ message: 'Provide a valid product and quantity' });
    }

    try {
        await withTransaction(async (connection) => {
            const { stock } = await getAvailableProduct(connection, productId);
            const [existingItems] = await connection.query(
                'SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ? FOR UPDATE',
                [req.user.id, productId]
            );
            const existingQuantity = Number(existingItems[0]?.quantity) || 0;
            if (stock < existingQuantity + quantity) {
                throw httpError(409, `Only ${Math.max(0, stock - existingQuantity)} item(s) are available`);
            }

            if (existingItems.length > 0) {
                await connection.query(
                    'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
                    [existingQuantity + quantity, req.user.id, productId]
                );
            } else {
                await connection.query(
                    'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
                    [req.user.id, productId, quantity]
                );
            }
        });
        res.status(201).json({ message: 'Item added to cart' });
    } catch (error) {
        sendError(res, error, 'Failed to add cart item');
    }
};

const setCartItemQuantity = async (req, res) => {
    const productId = productIdFrom(req.params.productId);
    const quantity = Number(req.body?.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).json({ message: 'Provide a valid product and quantity' });
    }

    try {
        await withTransaction(async (connection) => {
            const { stock } = await getAvailableProduct(connection, productId);
            if (quantity > stock) throw httpError(409, `Only ${stock} item(s) are available`);
            const [result] = await connection.query(
                'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
                [quantity, req.user.id, productId]
            );
            if (result.affectedRows === 0) {
                const [items] = await connection.query(
                    'SELECT product_id FROM cart_items WHERE user_id = ? AND product_id = ?',
                    [req.user.id, productId]
                );
                if (items.length === 0) throw httpError(404, 'Cart item not found');
            }
        });
        res.json({ message: 'Cart quantity updated' });
    } catch (error) {
        sendError(res, error, 'Failed to update cart quantity');
    }
};

const removeCartItem = async (req, res) => {
    const productId = productIdFrom(req.params.productId);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    try {
        await db.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
        res.json({ message: 'Cart item removed' });
    } catch (error) {
        sendError(res, error, 'Failed to remove cart item');
    }
};

const clearCart = async (req, res) => {
    try {
        await db.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
        res.json({ message: 'Cart cleared' });
    } catch (error) {
        sendError(res, error, 'Failed to clear cart');
    }
};

const syncGuestCart = async (req, res) => {
    const { syncId, items } = req.body || {};
    if (
        typeof syncId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(syncId) ||
        !Array.isArray(items) || items.length > 100
    ) {
        return res.status(400).json({ message: 'Invalid guest cart payload' });
    }

    const quantities = new Map();
    for (const item of items) {
        const productId = productIdFrom(item?.id || item?.productId || item?._id);
        const quantity = Number(item?.quantity || 1);
        if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
            return res.status(400).json({ message: 'Invalid guest cart item' });
        }
        quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    try {
        const result = await withTransaction(async (connection) => {
            const [syncResult] = await connection.query(
                'INSERT IGNORE INTO cart_syncs (user_id, sync_id) VALUES (?, ?)',
                [req.user.id, syncId]
            );
            if (syncResult.affectedRows === 0) {
                return { alreadySynced: true, discardedProductIds: [], cappedProductIds: [] };
            }

            const discardedProductIds = [];
            const cappedProductIds = [];
            for (const [productId, guestQuantity] of quantities.entries()) {
                const [products] = await connection.query(
                    'SELECT id, stock FROM products WHERE id = ? FOR UPDATE',
                    [productId]
                );
                const stock = Number(products[0]?.stock) || 0;
                if (products.length === 0 || stock <= 0) {
                    discardedProductIds.push(productId);
                    continue;
                }

                const [existingItems] = await connection.query(
                    'SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ? FOR UPDATE',
                    [req.user.id, productId]
                );
                const existingQuantity = Number(existingItems[0]?.quantity) || 0;
                const mergedQuantity = Math.min(stock, existingQuantity + guestQuantity);
                if (mergedQuantity < existingQuantity + guestQuantity) cappedProductIds.push(productId);

                if (existingItems.length > 0) {
                    await connection.query(
                        'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
                        [mergedQuantity, req.user.id, productId]
                    );
                } else {
                    await connection.query(
                        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
                        [req.user.id, productId, mergedQuantity]
                    );
                }
            }
            return { alreadySynced: false, discardedProductIds, cappedProductIds };
        });
        res.json(result);
    } catch (error) {
        sendError(res, error, 'Failed to sync guest cart');
    }
};

const getWishlist = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT p.id, p.name, p.price, p.image_url AS image, p.stock,
                    DATE_FORMAT(wi.created_at, '%Y-%m-%d') AS addedDate
             FROM wishlist_items wi
             JOIN products p ON p.id = wi.product_id
             WHERE wi.user_id = ?
             ORDER BY wi.created_at DESC, p.id ASC`,
            [req.user.id]
        );
        res.json(rows.map(row => ({
            ...row,
            price: Number(row.price),
            stock: Number(row.stock),
            inStock: Number(row.stock) > 0
        })));
    } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        res.status(500).json({ message: 'Unable to load wishlist' });
    }
};

const addWishlistItem = async (req, res) => {
    const productId = productIdFrom(req.body?.productId);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    try {
        const [products] = await db.query('SELECT id FROM products WHERE id = ?', [productId]);
        if (products.length === 0) return res.status(404).json({ message: 'Product not found' });
        await db.query(
            'INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)',
            [req.user.id, productId]
        );
        res.status(201).json({ message: 'Item added to wishlist' });
    } catch (error) {
        sendError(res, error, 'Failed to add wishlist item');
    }
};

const removeWishlistItem = async (req, res) => {
    const productId = productIdFrom(req.params.productId);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    try {
        await db.query('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
        res.json({ message: 'Wishlist item removed' });
    } catch (error) {
        sendError(res, error, 'Failed to remove wishlist item');
    }
};

const clearWishlist = async (req, res) => {
    try {
        await db.query('DELETE FROM wishlist_items WHERE user_id = ?', [req.user.id]);
        res.json({ message: 'Wishlist cleared' });
    } catch (error) {
        sendError(res, error, 'Failed to clear wishlist');
    }
};

const saveCartItemForLater = async (req, res) => {
    const productId = productIdFrom(req.params.productId);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    try {
        await withTransaction(async (connection) => {
            const [items] = await connection.query(
                'SELECT product_id FROM cart_items WHERE user_id = ? AND product_id = ? FOR UPDATE',
                [req.user.id, productId]
            );
            if (items.length === 0) throw httpError(404, 'Cart item not found');
            await connection.query(
                'INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)',
                [req.user.id, productId]
            );
            await connection.query(
                'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
                [req.user.id, productId]
            );
        });
        res.json({ message: 'Item saved for later' });
    } catch (error) {
        sendError(res, error, 'Failed to save cart item for later');
    }
};

const moveWishlistItemToCart = async (req, res) => {
    const productId = productIdFrom(req.params.productId);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    try {
        await withTransaction(async (connection) => {
            const [wishlistItems] = await connection.query(
                'SELECT product_id FROM wishlist_items WHERE user_id = ? AND product_id = ? FOR UPDATE',
                [req.user.id, productId]
            );
            if (wishlistItems.length === 0) throw httpError(404, 'Wishlist item not found');
            const { stock } = await getAvailableProduct(connection, productId);
            const [cartItems] = await connection.query(
                'SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ? FOR UPDATE',
                [req.user.id, productId]
            );
            const existingQuantity = Number(cartItems[0]?.quantity) || 0;
            if (stock <= existingQuantity) throw httpError(409, 'This product is out of stock');

            if (cartItems.length > 0) {
                await connection.query(
                    'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
                    [existingQuantity + 1, req.user.id, productId]
                );
            } else {
                await connection.query(
                    'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, 1)',
                    [req.user.id, productId]
                );
            }
            await connection.query(
                'DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?',
                [req.user.id, productId]
            );
        });
        res.json({ message: 'Item moved to cart' });
    } catch (error) {
        sendError(res, error, 'Failed to move wishlist item to cart');
    }
};

module.exports = {
    getCart,
    addCartItem,
    setCartItemQuantity,
    removeCartItem,
    clearCart,
    syncGuestCart,
    getWishlist,
    addWishlistItem,
    removeWishlistItem,
    clearWishlist,
    saveCartItemForLater,
    moveWishlistItemToCart
};
