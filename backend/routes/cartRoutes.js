const express = require('express');
const {
    getCart,
    addCartItem,
    setCartItemQuantity,
    removeCartItem,
    clearCart,
    syncGuestCart,
    saveCartItemForLater
} = require('../controllers/shoppingDataController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getCart);
router.post('/items', protect, addCartItem);
router.post('/sync', protect, syncGuestCart);
router.put('/items/:productId', protect, setCartItemQuantity);
router.post('/items/:productId/save-for-later', protect, saveCartItemForLater);
router.delete('/items/:productId', protect, removeCartItem);
router.delete('/', protect, clearCart);

module.exports = router;
