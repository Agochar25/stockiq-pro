const Product = require('../models/Product');
const { Category, Sale, Purchase, Activity } = require('../models/index');

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalProducts, totalCategories, outOfStock, lowStock,
      todaysSales, monthlyRevenue, recentActivities, monthlySalesData, topProducts
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Category.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, quantity: 0 }),
      Product.countDocuments({ isActive: true, $expr: { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$lowStockLevel'] }] } }),
      Sale.aggregate([{ $match: { createdAt: { $gte: today } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Sale.aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Activity.find().populate('user', 'name').sort('-createdAt').limit(10),
      Sale.aggregate([
        { $match: { createdAt: { $gte: new Date(today.getFullYear(), 0, 1) } } },
        { $group: { _id: { month: { $month: '$createdAt' } }, revenue: { $sum: '$total' }, count: { $sum: 1 } } },
        { $sort: { '_id.month': 1 } }
      ]),
      Sale.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.product', name: { $first: '$items.productName' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: '$items.total' } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalCategories,
        outOfStock,
        lowStock,
        todaysSales: { total: todaysSales[0]?.total || 0, count: todaysSales[0]?.count || 0 },
        monthlyRevenue: monthlyRevenue[0]?.total || 0
      },
      recentActivities,
      monthlySalesData,
      topProducts
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
