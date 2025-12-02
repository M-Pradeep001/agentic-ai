// Simple forecasting utilities (moving average + linear regression stub)
const Sale = require('../db/models/Sale');


async function averageDailySales(itemId, days = 7) {
const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const sales = await Sale.aggregate([
{ $match: { itemId, date: { $gte: since } } },
{ $group: { _id: '$itemId', total: { $sum: '$quantitySold' } } }
]);
const total = (sales[0] && sales[0].total) || 0;
return total / Math.max(1, days);
}


module.exports = { averageDailySales };