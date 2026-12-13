const express = require('express');
const { createSupportMessage, getSupportMessages } = require('../controllers/supportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/contact', createSupportMessage);
router.get('/admin/messages', protect, authorize('admin'), getSupportMessages);

module.exports = router;
