const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  sku:           { type: String, unique: true, sparse: true },
  barcode:       { type: String, unique: true, sparse: true },
  description:   { type: String },
  category:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  supplier:      { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  buyingPrice:   { type: Number, required: true, min: 0 },
  sellingPrice:  { type: Number, required: true, min: 0 },
  quantity:      { type: Number, default: 0, min: 0 },
  lowStockLevel: { type: Number, default: 10 },
  unit:          { type: String, default: 'pcs' },
  image:         { type: String, default: '' },
  expiryDate:    { type: Date },
  warehouse:     { type: String, default: 'Main Warehouse' },
  isActive:      { type: Boolean, default: true }
}, { timestamps: true });

productSchema.virtual('stockStatus').get(function () {
  if (this.quantity === 0) return 'out_of_stock';
  if (this.quantity <= this.lowStockLevel) return 'low_stock';
  return 'in_stock';
});

productSchema.virtual('profit').get(function () {
  return this.sellingPrice - this.buyingPrice;
});

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
