// Tools that agent can call to interact with DB and external services
const Stock = require('../db/models/Stock');
const Sale = require('../db/models/Sale');
const PurchaseOrder = require('../db/models/PurchaseOrder');
const { sendEmail } = require('../services/emailService');
const { sendWhatsApp } = require('../services/whatsappService');
const forecasting = require('../services/forecasting');
const emailService = require('../services/emailService');


async function getAllStocks() {
return Stock.find({}).lean();
}


async function getSalesForItem(itemId, sinceDays = 30) {
const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);
return Sale.find({ itemId, date: { $gte: since } }).sort({ date: -1 }).lean();
}


async function createPurchaseOrder({ itemId, quantity, supplier }) {
const po = await PurchaseOrder.create({ itemId, quantity, supplier });
return po;
}


async function notifyOwner(summary) {
const ownerEmail = process.env.OWNER_EMAIL;
const ownerPhone = process.env.OWNER_PHONE;
if (ownerEmail) await sendEmail(ownerEmail, 'Daily Shop Summary', summary);
if (ownerPhone) await sendWhatsApp(ownerPhone, summary);
}


async function executePlan(plan = [], config = {}) {
  const results = [];
  
  try {
    for (const step of plan) {
      try {
        if (step.action === 'forecast') {
          results.push(await forecasting.forecast(step.params));
        } else if (step.action === 'email') {
          const emailResult = await emailService.sendEmail({ 
            to: step.params.to || process.env.OWNER_EMAIL,
            subject: step.params.subject || 'Automated Email', 
            text: step.params.text || 'Automated report' 
          });
          results.push(emailResult);
        } else {
          results.push({ skipped: step.action });
        }
      } catch (err) {
        results.push({ error: err.message, step: step.action });
      }
    }
  } catch (err) {
    console.error('Plan execution error:', err.message);
  }
  
  return results;
}


module.exports = { getAllStocks, getSalesForItem, createPurchaseOrder, notifyOwner, executePlan };