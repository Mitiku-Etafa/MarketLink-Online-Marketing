const express = require('express');
const { listSellers, getSeller } = require('../controllers/sellerController');

const router = express.Router();

router.get('/', listSellers);
router.get('/:id', getSeller);

module.exports = router;
