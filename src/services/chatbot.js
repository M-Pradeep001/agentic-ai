const OpenAI = require('openai');
const Stock = require('../db/models/Stock');
const Sale = require('../db/models/Sale');
const PurchaseOrder = require('../db/models/PurchaseOrder');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function getContextFromDB() {
  try {
    const stocks = await Stock.find().lean();
    const sales = await Sale.find().lean();
    const purchaseOrders = await PurchaseOrder.find().lean();
    
    return {
      stocks,
      sales,
      purchaseOrders,
      summary: {
        totalStockItems: stocks.length,
        totalSales: sales.length,
        totalPOs: purchaseOrders.length
      }
    };
  } catch (err) {
    console.error('DB context error:', err.message);
    return { error: err.message };
  }
}

async function chat(userMessage) {
  try {
    // Get database context
    const dbContext = await getContextFromDB();
    
    const systemPrompt = `You are a helpful inventory management assistant. You have access to the following database:

**Stock Data:**
${JSON.stringify(dbContext.stocks, null, 2)}

**Sales Data:**
${JSON.stringify(dbContext.sales, null, 2)}

**Purchase Orders:**
${JSON.stringify(dbContext.purchaseOrders, null, 2)}

**Summary:**
- Total Stock Items: ${dbContext.summary.totalStockItems}
- Total Sales Records: ${dbContext.summary.totalSales}
- Total Purchase Orders: ${dbContext.summary.totalPOs}

Answer user questions based on this data. Be concise and accurate.`;

    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: userMessage
      }
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500
    });

    return {
      success: true,
      message: response.choices[0].message.content,
      usage: {
        prompt_tokens: response.usage.prompt_tokens,
        completion_tokens: response.usage.completion_tokens
      }
    };
  } catch (err) {
    console.error('Chat error:', err.message);
    return { error: err.message };
  }
}

module.exports = { chat, getContextFromDB };
