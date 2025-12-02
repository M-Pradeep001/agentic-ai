const express = require('express');
const Agent = require('../agent/agent');
const emailService = require('../services/emailService');
const whatsappService = require('../services/whatsappService');
const forecasting = require('../services/forecasting');
const chatbot = require('../services/chatbot');
const Stock = require('../db/models/Stock');
const Sale = require('../db/models/Sale');
const PurchaseOrder = require('../db/models/PurchaseOrder');

module.exports = function setupRoutes(app) {
  const router = express.Router();
  
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
  
  router.get('/api/ping', (req, res) => {
    res.json({ pong: true });
  });
  
  // Agent
  router.post('/api/agent/act', async (req, res) => {
    try {
      const agent = new Agent();
      const result = await agent.act(req.body || {});
      res.json({ success: true, result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Chatbot
  router.post('/api/chat', async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) return res.status(400).json({ error: 'Message required' });
      const result = await chatbot.chat(message);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  router.get('/api/chat/context', async (req, res) => {
    try {
      const context = await chatbot.getContextFromDB();
      res.json({ success: true, context });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Email
  router.post('/api/email/send', async (req, res) => {
    try {
      const { to, subject, text } = req.body;
      const result = await emailService.sendEmail({ to, subject, text });
      res.json({ success: true, result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Forecast
  router.post('/api/forecast', async (req, res) => {
    try {
      const { horizonDays } = req.body;
      const result = await forecasting.forecast({ horizonDays });
      res.json({ success: true, result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Stock
  router.post('/api/stock/add', async (req, res) => {
    try {
      const { sku, quantity, location } = req.body;
      const stock = await Stock.findOneAndUpdate(
        { sku },
        { sku, quantity, location },
        { upsert: true, new: true }
      );
      res.json({ success: true, stock });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  router.get('/api/stock/list', async (req, res) => {
    try {
      const stocks = await Stock.find();
      res.json({ success: true, stocks });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Sales
  router.post('/api/sales/add', async (req, res) => {
    try {
      const { sku, quantity } = req.body;
      const sale = new Sale({ sku, quantity });
      await sale.save();
      res.json({ success: true, sale });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  router.get('/api/sales/list', async (req, res) => {
    try {
      const sales = await Sale.find();
      res.json({ success: true, sales });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // Purchase Orders
  router.post('/api/po/create', async (req, res) => {
    try {
      const { supplier, items } = req.body;
      const po = new PurchaseOrder({ supplier, items });
      await po.save();
      res.json({ success: true, po });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  router.get('/api/po/list', async (req, res) => {
    try {
      const pos = await PurchaseOrder.find();
      res.json({ success: true, pos });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // WhatsApp
  router.post('/api/whatsapp/send', async (req, res) => {
    try {
      const { body } = req.body;
      const result = await whatsappService.sendWhatsApp({ body });
      res.json({ success: true, result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.use('/', router);
};