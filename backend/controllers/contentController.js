const db = require('../config/db');

const CONTENT_TYPES = new Set(['faq', 'help_faq', 'help_article', 'help_tip']);
const CONTENT_STATUSES = new Set(['draft', 'published']);

const getPublishedContent = async (req, res) => {
    const { type } = req.query;
    if (type && !CONTENT_TYPES.has(type)) {
        return res.status(400).json({ message: 'Invalid content type' });
    }

    try {
        const typeFilter = type ? ' AND content_type = ?' : '';
        const params = type ? [type] : [];
        const [rows] = await db.query(
            `SELECT id, content_type, slug, category, title, body, keywords, sort_order
             FROM site_content
             WHERE status = 'published'${typeFilter}
             ORDER BY sort_order ASC, id ASC`,
            params
        );
        res.json(rows);
    } catch (error) {
        console.error('Failed to fetch published content:', error);
        res.status(500).json({ message: 'Unable to load content' });
    }
};

const getAdminContent = async (req, res) => {
    const { type, status } = req.query;
    if (type && !CONTENT_TYPES.has(type)) {
        return res.status(400).json({ message: 'Invalid content type' });
    }
    if (status && !CONTENT_STATUSES.has(status)) {
        return res.status(400).json({ message: 'Invalid content status' });
    }

    const filters = [];
    const params = [];
    if (type) {
        filters.push('content_type = ?');
        params.push(type);
    }
    if (status) {
        filters.push('status = ?');
        params.push(status);
    }
    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    try {
        const [rows] = await db.query(
            `SELECT id, content_type, slug, category, title, body, keywords, status, sort_order, published_at
             FROM site_content
             ${whereClause}
             ORDER BY content_type ASC, sort_order ASC, id ASC`,
            params
        );
        res.json(rows);
    } catch (error) {
        console.error('Failed to fetch admin content:', error);
        res.status(500).json({ message: 'Unable to load content' });
    }
};

const updateAdminContent = async (req, res) => {
    const id = Number(req.params.id);
    const { title, category, body, keywords, status, sort_order: sortOrder } = req.body;

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Invalid content id' });
    }
    if (
        typeof title !== 'string' || !title.trim() ||
        title.trim().length > 255 ||
        typeof category !== 'string' || !category.trim() ||
        category.trim().length > 100 ||
        typeof body !== 'string' ||
        (status === 'published' && !body.trim()) ||
        (keywords !== null && keywords !== undefined && typeof keywords !== 'string') ||
        !CONTENT_STATUSES.has(status) ||
        !Number.isInteger(sortOrder) || sortOrder < 0
    ) {
        return res.status(400).json({ message: 'Invalid content fields' });
    }

    try {
        const [existing] = await db.query('SELECT id FROM site_content WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Content not found' });
        }

        await db.query(
            `UPDATE site_content
             SET title = ?, category = ?, body = ?, keywords = ?, status = ?, sort_order = ?,
                 published_at = CASE
                     WHEN ? = 'published' THEN COALESCE(published_at, CURRENT_TIMESTAMP)
                     ELSE NULL
                 END
             WHERE id = ?`,
            [title.trim(), category.trim(), body, keywords || null, status, sortOrder, status, id]
        );

        res.json({ message: 'Content updated successfully' });
    } catch (error) {
        console.error('Failed to update content:', error);
        res.status(500).json({ message: 'Unable to update content' });
    }
};

module.exports = { getPublishedContent, getAdminContent, updateAdminContent };
