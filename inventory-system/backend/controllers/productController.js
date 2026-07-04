const Product = require('../models/Product');
const { Activity } = require('../models/index');

exports.getProducts = async (req, res) => {
  try {
    const { search, category, supplier, status, page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const query = { isActive: true };
    if (search) query.$or = [{ name: /.*${search}.*/i }, { barcode: search }, { sku: search }];
    if (category) query.category = category;
    if (supplier) query.supplier = supplier;
    if (status === 'low_stock') query.$expr = { $lte: ['$quantity', '$lowStockLevel'] };
    if (status === 'out_of_stock') query.quantity = 0;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name color')
      .populate('supplier', 'name')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category supplier');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    if (req.file) req.body.image = `/uploads/${req.file.filename}`;
    const product = await Product.create(req.body);
    await product.populate('category supplier');
    await Activity.create({ user: req.user._id, action: 'CREATE_PRODUCT', entity: 'Product', details: `Created product: ${product.name}` });
    req.io.emit('product_created', product);
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    if (req.file) req.body.image = `/uploads/${req.file.filename}`;
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category supplier');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    await Activity.create({ user: req.user._id, action: 'UPDATE_PRODUCT', entity: 'Product', details: `Updated product: ${product.name}` });
    req.io.emit('product_updated', product);
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    await Activity.create({ user: req.user._id, action: 'DELETE_PRODUCT', entity: 'Product', details: `Deleted product: ${product.name}` });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, $expr: { $lte: ['$quantity', '$lowStockLevel'] } })
      .populate('category', 'name')
      .sort('quantity');
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
