const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

let client;
if (accountSid && authToken) {
  client = twilio(accountSid, authToken);
}

async function sendWhatsApp({ to, body = '' } = {}) {
  try {
    if (!client) {
      return { error: 'Twilio not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env' };
    }

    const recipientPhone = to || process.env.TWILIO_WHATSAPP_TO;
    const fromPhone = process.env.TWILIO_WHATSAPP_FROM;

    if (!recipientPhone || !fromPhone) {
      return { error: 'WhatsApp phone numbers not configured in .env' };
    }

    if (!body || body.trim() === '') {
      return { error: 'Message body cannot be empty' };
    }

    const msg = await client.messages.create({
      from: fromPhone,
      to: recipientPhone,
      body: body
    });

    return { success: true, sid: msg.sid, message: 'WhatsApp sent successfully' };
  } catch (err) {
    console.error('WhatsApp send error:', err.message);
    return { error: err.message };
  }
}

module.exports = { sendWhatsApp };