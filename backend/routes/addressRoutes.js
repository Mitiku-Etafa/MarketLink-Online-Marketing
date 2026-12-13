const express = require('express');
const {
    listAddresses,
    createAddress,
    updateAddress,
    deleteAddress
} = require('../controllers/addressController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
    .get(protect, listAddresses)
    .post(protect, createAddress);

router.route('/:id')
    .put(protect, updateAddress)
    .delete(protect, deleteAddress);

module.exports = router;
