const mongoose = require('mongoose');

// Category
const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  color:       { type: String, default: '#6366f1' },
  icon:        { type: String, default: 'box' },
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });
categorySchema.virtual('productCount', { ref: 'Product', localField: '_id', foreignField: 'category', count: true });
const Category = mongoose.model('Category', categorySchema);

// Supplier
const supplierSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  contactPerson: { type: String },
  email:         { type: String },
  phone:         { type: String },
  address:       { type: String },
  gstNumber:     { type: String },
  isActive:      { type: Boolean, default: true }
}, { timestamps: true });
const Supplier = mongoose.model('Supplier', supplierSchema);

// Sale Item sub-schema
const saleItemSchema = new mongoose.Schema({
  product:      { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName:  { type: String, required: true },
  quantity:     { type: Number, required: true, min: 1 },
  unitPrice:    { type: Number, required: true },
  total:        { type: Number, required: true }
});

// Sale
const saleSchema = new mongoose.Schema({
  invoiceNumber:  { type: String, unique: true },
  customer:       { name: String, email: String, phone: String },
  items:          [saleItemSchema],
  subtotal:       { type: Number, required: true },
  tax:            { type: Number, default: 0 },
  discount:       { type: Number, default: 0 },
  total:          { type: Number, required: true },
  paymentMethod:  { type: String, enum: ['cash', 'card', 'upi', 'bank_transfer'], default: 'cash' },
  paymentStatus:  { type: String, enum: ['paid', 'pending', 'partial'], default: 'paid' },
  notes:          { type: String },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

saleSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Sale').countDocuments();
    this.invoiceNumber = `INV-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});
const Sale = mongoose.model('Sale', saleSchema);

// Purchase
const purchaseSchema = new mongoose.Schema({
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  supplier:      { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  quantity:      { type: Number, required: true, min: 1 },
  purchasePrice: { type: Number, required: true },
  totalCost:     { type: Number, required: true },
  date:          { type: Date, default: Date.now },
  notes:         { type: String },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Purchase = mongoose.model('Purchase', purchaseSchema);

// Activity Log
const activitySchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action:  { type: String, required: true },
  entity:  { type: String },
  details: { type: String },
  ip:      { type: String }
}, { timestamps: true });
const Activity = mongoose.model('Activity', activitySchema);

module.exports = { Category, Supplier, Sale, Purchase, Activity };
