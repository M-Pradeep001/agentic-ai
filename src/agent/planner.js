// Planner: decides whether to create POs based on forecasts + reorder level
const { averageDailySales } = require('../services/forecasting');
const { createPurchaseOrder, notifyOwner } = require('./tools');


async function evaluateStockAndPlan(stock) {
const { itemId, name, quantity, reorderLevel, supplier, leadTimeDays = 3 } = stock;
const avgDaily = await averageDailySales(itemId, 7); // last 7 days
const daysLeft = quantity / Math.max(0.0001, avgDaily);


const needsReorder = (
quantity <= reorderLevel ||
daysLeft <= (leadTimeDays + 2) // buffer
);


return { itemId, name, quantity, avgDaily, daysLeft, needsReorder, supplier };
}


async function planForStocks(stocks) {
const actions = [];
for (const s of stocks) {
const ev = await evaluateStockAndPlan(s);
if (ev.needsReorder) {
// simplistic desired order size = reorderLevel*3 - current quantity (example)
const suggestedQty = Math.max( Math.ceil((ev.avgDaily * (s.leadTimeDays + 7)) - ev.quantity), s.reorderLevel * 2 );
const po = await createPurchaseOrder({ itemId: ev.itemId, quantity: suggestedQty, supplier: ev.supplier });
actions.push({ type: 'PO_CREATED', po, item: ev });
await notifyOwner(`PO created for ${ev.name} (${ev.itemId}) qty ${suggestedQty}`);
}
}
return actions;
}

function createPlan(context = {}) {
  const plan = [];
  
  // Check if user wants to send email
  const query = (context.query || '').toLowerCase();
  
  if (query.includes('send') && query.includes('email')) {
    plan.push({
      action: 'email',
      params: {
        to: context.email || process.env.OWNER_EMAIL,
        subject: context.subject || 'Message from Agent',
        text: context.message || 'Automated email from agent app'
      }
    });
  } else {
    // Default forecast plan
    plan.push({ action: 'forecast', params: { horizonDays: 7 } });
  }
  
  return plan;
}


module.exports = { planForStocks, createPlan };