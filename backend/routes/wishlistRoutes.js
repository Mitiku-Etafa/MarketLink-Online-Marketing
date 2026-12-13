const express = require('express');
const {
    getWishlist,
    addWishlistItem,
    removeWishlistItem,
    clearWishlist,
    moveWishlistItemToCart
} = require('../controllers/shoppingDataController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getWishlist);
router.post('/items', protect, addWishlistItem);
router.post('/items/:productId/move-to-cart', protect, moveWishlistItemToCart);
router.delete('/items/:productId', protect, removeWishlistItem);
router.delete('/', protect, clearWishlist);

module.exports = router;
