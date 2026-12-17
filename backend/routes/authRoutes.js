const express = require('express');
const router = express.Router();
const { registerUser, loginUser, verifyEmail, resendVerificationEmail, googleAuth, getUserProfile, updateUserProfile, getAllUsers, updateUserRole, deleteUser, switchToSeller, forgotPassword, verifyResetCode, resetPassword } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);

router.post('/switch-to-seller', protect, switchToSeller);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);

// Password reset
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-code', verifyResetCode);
router.post('/reset-password', resetPassword);

router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

// Admin Routes
router.get('/users', protect, authorize('admin'), getAllUsers);
router.route('/users/:id')
    .put(protect, authorize('admin'), updateUserRole)
    .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
