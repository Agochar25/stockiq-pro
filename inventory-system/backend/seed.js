const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const { Category, Supplier } = require('./models/index');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  // Clear
  await Promise.all([User.deleteMany(), Product.deleteMany(), Category.deleteMany(), Supplier.deleteMany()]);

  // Users
  await User.create([
    { name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin' },
    { name: 'John Employee', email: 'emp@demo.com', password: 'emp123', role: 'employee' }
  ]);

  // Categories
  const cats = await Category.create([
    { name: 'Electronics', color: '#6366f1' },
    { name: 'Food & Beverage', color: '#22c55e' },
    { name: 'Medical', color: '#ef4444' },
    { name: 'Clothing', color: '#f59e0b' },
    { name: 'Furniture', color: '#8b5cf6' }
  ]);

  // Suppliers
  const sups = await Supplier.create([
    { name: 'ABC Electronics', contactPerson: 'Raj Sharma', phone: '9876543210', email: 'raj@abc.com', gstNumber: 'GST123456' },
    { name: 'Global Traders', contactPerson: 'Priya Patel', phone: '9123456780', email: 'priya@global.com' }
  ]);

  // Products
  await Product.create([
    { name: 'Laptop HP ProBook', sku: 'HP-001', category: cats[0]._id, supplier: sups[0]._id, buyingPrice: 45000, sellingPrice: 55000, quantity: 15, lowStockLevel: 5 },
    { name: 'Wireless Mouse', sku: 'MS-001', category: cats[0]._id, supplier: sups[0]._id, buyingPrice: 500, sellingPrice: 850, quantity: 4, lowStockLevel: 10 },
    { name: 'USB-C Hub', sku: 'USB-001', category: cats[0]._id, buyingPrice: 800, sellingPrice: 1200, quantity: 0, lowStockLevel: 5 },
    { name: 'Office Chair', sku: 'CHR-001', category: cats[4]._id, supplier: sups[1]._id, buyingPrice: 8000, sellingPrice: 12000, quantity: 8, lowStockLevel: 3 },
    { name: 'Paracetamol 500mg', sku: 'MED-001', category: cats[2]._id, buyingPrice: 20, sellingPrice: 45, quantity: 200, lowStockLevel: 50 },
  ]);

  console.log('✅ Seed complete!');
  console.log('Admin: admin@demo.com / admin123');
  console.log('Employee: emp@demo.com / emp123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
