const mongoose = require('mongoose');

const PurchaseOrderSchema = new mongoose.Schema({
  supplier: String,
  items: [{ sku: String, quantity: Number }],
  status: { type: String, default: 'open' }
}, { timestamps: true });

module.exports = mongoose.model('PurchaseOrder', PurchaseOrderSchema);
