const db = require('../config/db');

const listSellers = async (_req, res) => {
    try {
        const [sellers] = await db.query(`
            SELECT
                u.id,
                u.name,
                u.avatar,
                u.bio,
                u.created_at,
                COUNT(DISTINCT p.id) AS product_count,
                COALESCE(SUM(oi.quantity), 0) AS items_sold
            FROM users u
            LEFT JOIN products p ON p.seller_id = u.id
            LEFT JOIN order_items oi ON oi.product_id = p.id
            WHERE u.role IN ('seller', 'both')
            GROUP BY u.id, u.name, u.avatar, u.bio, u.created_at
            ORDER BY items_sold DESC, product_count DESC, u.id
        `);
        res.json(sellers);
    } catch (error) {
        console.error('Error fetching sellers:', error);
        res.status(500).json({ message: 'Error fetching sellers' });
    }
};

const getSeller = async (req, res) => {
    const sellerId = Number(req.params.id);
    if (!Number.isInteger(sellerId) || sellerId < 1) {
        return res.status(400).json({ message: 'A valid seller id is required' });
    }

    try {
        const [sellers] = await db.query(
            "SELECT id, name, avatar, bio, created_at FROM users WHERE id = ? AND role IN ('seller', 'both')",
            [sellerId]
        );
        if (sellers.length === 0) {
            return res.status(404).json({ message: 'Seller not found' });
        }

        const [products] = await db.query(
            'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.seller_id = ? ORDER BY p.created_at DESC',
            [sellerId]
        );
        res.json({ seller: sellers[0], products });
    } catch (error) {
        console.error('Error fetching seller store:', error);
        res.status(500).json({ message: 'Error fetching seller store' });
    }
};

module.exports = { listSellers, getSeller };
