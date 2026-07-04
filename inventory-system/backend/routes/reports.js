const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Sale, Purchase } = require('../models/index');
const Product = require('../models/Product');

router.get('/inventory', protect, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).populate('category', 'name').populate('supplier', 'name').sort('name');
    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.buyingPrice), 0);
    res.json({ success: true, products, totalValue });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/sales', protect, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const match = {};
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }
    const sales = await Sale.find(match).populate('createdBy', 'name').sort('-createdAt');
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    res.json({ success: true, sales, totalRevenue, count: sales.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/dashboard', protect, async (req, res) => {
  const { getDashboardStats } = require('../controllers/dashboardController');
  return getDashboardStats(req, res);
});

module.exports = router;
