const API_URL = 'http://localhost:3000';
let chatHistory = [];

// Check server status on load
window.addEventListener('load', checkServerStatus);

async function checkServerStatus() {
  try {
    const res = await fetch(`${API_URL}/health`);
    if (res.ok) {
      updateStatus('✓ Server Connected', 'ok');
    }
  } catch {
    updateStatus('✗ Server Offline', 'error');
  }
}

function updateStatus(msg, cls) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = `status ${cls}`;
}

function showResult(elementId, data, isError = false) {
  const el = document.getElementById(elementId);
  el.textContent = JSON.stringify(data, null, 2);
  el.className = `result ${isError ? 'error' : 'success'}`;
}

// Chatbot
async function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  
  if (!message) return;
  
  // Add user message to chat
  addChatMessage('user', message);
  input.value = '';
  
  try {
    const res = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    
    const data = await res.json();
    
    if (data.success) {
      addChatMessage('bot', data.message);
    } else {
      addChatMessage('bot', `Error: ${data.error}`);
    }
  } catch (err) {
    addChatMessage('bot', `Connection error: ${err.message}`);
  }
}

function addChatMessage(sender, text) {
  const container = document.getElementById('chat-messages');
  const msgEl = document.createElement('div');
  msgEl.className = `chat-message ${sender}`;
  msgEl.textContent = text;
  container.appendChild(msgEl);
  container.scrollTop = container.scrollHeight;
}

// Health Check
async function testHealth() {
  try {
    const res = await fetch(`${API_URL}/health`);
    const data = await res.json();
    showResult('health-result', data);
  } catch (err) {
    showResult('health-result', { error: err.message }, true);
  }
}

// Ping
async function testPing() {
  try {
    const res = await fetch(`${API_URL}/api/ping`);
    const data = await res.json();
    showResult('health-result', data);
  } catch (err) {
    showResult('health-result', { error: err.message }, true);
  }
}

// Agent
async function runAgent() {
  const query = document.getElementById('query').value;
  try {
    const res = await fetch(`${API_URL}/api/agent/act`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    showResult('agent-result', data, !res.ok);
  } catch (err) {
    showResult('agent-result', { error: err.message }, true);
  }
}

// Email
async function sendEmail() {
  const to = document.getElementById('email-to').value;
  const subject = document.getElementById('email-subject').value;
  const text = document.getElementById('email-text').value;
  try {
    const res = await fetch(`${API_URL}/api/email/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, text })
    });
    const data = await res.json();
    showResult('email-result', data, !res.ok);
  } catch (err) {
    showResult('email-result', { error: err.message }, true);
  }
}

// Forecast
async function runForecast() {
  const horizonDays = document.getElementById('horizon-days').value || 7;
  try {
    const res = await fetch(`${API_URL}/api/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ horizonDays })
    });
    const data = await res.json();
    showResult('forecast-result', data, !res.ok);
  } catch (err) {
    showResult('forecast-result', { error: err.message }, true);
  }
}

// Stock
async function addStock() {
  const sku = document.getElementById('sku').value;
  const quantity = document.getElementById('quantity').value;
  const location = document.getElementById('location').value;
  try {
    const res = await fetch(`${API_URL}/api/stock/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku, quantity: parseInt(quantity), location })
    });
    const data = await res.json();
    showResult('stock-result', data, !res.ok);
  } catch (err) {
    showResult('stock-result', { error: err.message }, true);
  }
}

async function getStocks() {
  try {
    const res = await fetch(`${API_URL}/api/stock/list`);
    const data = await res.json();
    showResult('stock-result', data, !res.ok);
  } catch (err) {
    showResult('stock-result', { error: err.message }, true);
  }
}

// Sales
async function recordSale() {
  const sku = document.getElementById('sale-sku').value;
  const quantity = document.getElementById('sale-quantity').value;
  try {
    const res = await fetch(`${API_URL}/api/sales/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku, quantity: parseInt(quantity) })
    });
    const data = await res.json();
    showResult('sales-result', data, !res.ok);
  } catch (err) {
    showResult('sales-result', { error: err.message }, true);
  }
}

async function getSales() {
  try {
    const res = await fetch(`${API_URL}/api/sales/list`);
    const data = await res.json();
    showResult('sales-result', data, !res.ok);
  } catch (err) {
    showResult('sales-result', { error: err.message }, true);
  }
}

// Purchase Orders
async function createPO() {
  const supplier = document.getElementById('supplier').value;
  const itemsStr = document.getElementById('po-items').value;
  try {
    const items = JSON.parse(itemsStr);
    const res = await fetch(`${API_URL}/api/po/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplier, items })
    });
    const data = await res.json();
    showResult('po-result', data, !res.ok);
  } catch (err) {
    showResult('po-result', { error: err.message }, true);
  }
}

async function getPOs() {
  try {
    const res = await fetch(`${API_URL}/api/po/list`);
    const data = await res.json();
    showResult('po-result', data, !res.ok);
  } catch (err) {
    showResult('po-result', { error: err.message }, true);
  }
}

// WhatsApp
async function sendWhatsApp() {
  const body = document.getElementById('whatsapp-message').value;
  try {
    const res = await fetch(`${API_URL}/api/whatsapp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body })
    });
    const data = await res.json();
    showResult('whatsapp-result', data, !res.ok);
  } catch (err) {
    showResult('whatsapp-result', { error: err.message }, true);
  }
}
