const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createSale, getSales, getSale } = require('../controllers/salesController');
router.get('/', protect, getSales);
router.get('/:id', protect, getSale);
router.post('/', protect, createSale);
module.exports = router;
