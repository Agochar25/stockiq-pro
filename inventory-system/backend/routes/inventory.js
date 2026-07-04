const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Purchase, Activity } = require('../models/index');
const Product = require('../models/Product');

router.get('/', protect, async (req, res) => {
  try {
    const purchases = await Purchase.find().populate('product', 'name sku').populate('supplier', 'name').populate('createdBy', 'name').sort('-createdAt').limit(50);
    res.json({ success: true, purchases });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});
router.post('/receive', protect, async (req, res) => {
  try {
    const { product: productId, supplier, quantity, purchasePrice, notes } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.quantity += Number(quantity);
    await product.save();
    const purchase = await Purchase.create({ product: productId, supplier, quantity, purchasePrice, totalCost: quantity * purchasePrice, notes, createdBy: req.user._id });
    await Activity.create({ user: req.user._id, action: 'RECEIVE_STOCK', entity: 'Inventory', details: `Received ${quantity} units of ${product.name}` });
    req.io.emit('stock_updated', { productId, newQuantity: product.quantity });
    res.status(201).json({ success: true, purchase, newQuantity: product.quantity });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});
module.exports = router;
