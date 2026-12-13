const express = require('express');
const {
    getPublishedContent,
    getAdminContent,
    updateAdminContent
} = require('../controllers/contentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/admin', protect, authorize('admin'), getAdminContent);
router.put('/admin/:id', protect, authorize('admin'), updateAdminContent);
router.get('/', getPublishedContent);

module.exports = router;
