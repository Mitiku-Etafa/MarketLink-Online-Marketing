const db = require('../config/db');

const createSupportMessage = async (req, res) => {
    const { name, email, subject, message } = req.body || {};
    const trimmed = {
        name: typeof name === 'string' ? name.trim() : '',
        email: typeof email === 'string' ? email.trim().toLowerCase() : '',
        subject: typeof subject === 'string' ? subject.trim() : '',
        message: typeof message === 'string' ? message.trim() : ''
    };

    if (
        !trimmed.name || trimmed.name.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email) || trimmed.email.length > 254 ||
        !trimmed.subject || trimmed.subject.length > 200 ||
        trimmed.message.length < 5 || trimmed.message.length > 5000
    ) {
        return res.status(400).json({ message: 'Please provide valid contact details and a message' });
    }

    try {
        const [result] = await db.query(
            `INSERT INTO support_messages (name, email, subject, message)
             VALUES (?, ?, ?, ?)`,
            [trimmed.name, trimmed.email, trimmed.subject, trimmed.message]
        );
        res.status(201).json({ message: 'Support request received', ticketId: result.insertId });
    } catch (error) {
        console.error('Failed to store support request:', error);
        res.status(500).json({ message: 'Unable to send your message' });
    }
};

const getSupportMessages = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id, name, email, subject, message, status, created_at
             FROM support_messages
             ORDER BY created_at DESC, id DESC`
        );
        res.json(rows);
    } catch (error) {
        console.error('Failed to fetch support requests:', error);
        res.status(500).json({ message: 'Unable to load support requests' });
    }
};

module.exports = { createSupportMessage, getSupportMessages };
