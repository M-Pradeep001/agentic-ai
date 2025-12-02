const mongoose = require('mongoose');


const SupplierSchema = new mongoose.Schema({
name: String,
email: String,
phone: String
});


const StockSchema = new mongoose.Schema({
itemId: { type: String, required: true, unique: true },
name: { type: String, required: true },
quantity: { type: Number, default: 0 },
reorderLevel: { type: Number, default: 10 },
leadTimeDays: { type: Number, default: 3 },
unitPrice: { type: Number, default: 0 },
supplier: SupplierSchema,
}, { timestamps: true });


module.exports = mongoose.model('Stock', StockSchema);