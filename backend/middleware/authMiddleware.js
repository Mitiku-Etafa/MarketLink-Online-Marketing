const jwt = require('jsonwebtoken');
const db = require('../config/db');
const normalizeRole = require('../utils/roles');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the database
            const [users] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);

            if (users.length === 0) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            req.user = {
                ...users[0],
                role: normalizeRole(users[0].role) || users[0].role
            };
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;
        const isAuthorized = roles.includes(userRole) ||
            (userRole === 'both' && roles.some((role) => ['user', 'buyer', 'seller'].includes(role)));
        if (!isAuthorized) {
            return res.status(403).json({
                message: `User role ${userRole} is not authorized to access this route`
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
