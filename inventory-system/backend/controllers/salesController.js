const { Sale, Activity } = require('../models/index');
const Product = require('../models/Product');

exports.createSale = async (req, res) => {
  try {
    const { items, customer, tax, discount, paymentMethod, notes } = req.body;

    // Validate stock and calculate totals
    let subtotal = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
      if (product.quantity < item.quantity)
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });

      const itemTotal = product.sellingPrice * item.quantity;
      subtotal += itemTotal;
      saleItems.push({ product: product._id, productName: product.name, quantity: item.quantity, unitPrice: product.sellingPrice, total: itemTotal });

      // Deduct stock
      product.quantity -= item.quantity;
      await product.save();

      // Real-time low stock alert
      if (product.quantity <= product.lowStockLevel) {
        req.io.emit('low_stock_alert', { product: product.name, quantity: product.quantity, lowStockLevel: product.lowStockLevel });
      }
    }

    const taxAmount = (subtotal * (tax || 0)) / 100;
    const discountAmount = discount || 0;
    const total = subtotal + taxAmount - discountAmount;

    const sale = await Sale.create({
      items: saleItems, customer, subtotal, tax: taxAmount, discount: discountAmount, total,
      paymentMethod, notes, createdBy: req.user._id
    });

    await Activity.create({ user: req.user._id, action: 'CREATE_SALE', entity: 'Sale', details: `Sale ${sale.invoiceNumber} — ₹${total}` });
    req.io.emit('sale_created', { invoiceNumber: sale.invoiceNumber, total });

    res.status(201).json({ success: true, sale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSales = async (req, res) => {
  try {
    const { page = 1, limit = 20, startDate, endDate } = req.query;
    const query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    const total = await Sale.countDocuments(query);
    const sales = await Sale.find(query).populate('createdBy', 'name').sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, total, sales });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('createdBy', 'name').populate('items.product', 'name sku');
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, sale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
