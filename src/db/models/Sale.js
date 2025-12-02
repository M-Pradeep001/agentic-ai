const mongoose = require('mongoose');


const SaleSchema = new mongoose.Schema({
itemId: { type: String, required: true },
date: { type: Date, default: Date.now },
quantitySold: { type: Number, required: true },
price: { type: Number, required: true }
});


module.exports = mongoose.model('Sale', SaleSchema);