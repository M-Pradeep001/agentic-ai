// Minimal email sender using nodemailer placeholder
const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
host: process.env.EMAIL_HOST || 'smtp.gmail.com',
port: Number(process.env.EMAIL_PORT) || 587,
secure: false,
auth: {
user: process.env.EMAIL_USER || '',
pass: process.env.EMAIL_PASS || ''
}
});


async function sendEmail({ to = process.env.OWNER_EMAIL, subject = '', text = '' } = {}) {
try {
if (!to) {
return { error: 'No recipient email provided' };
}
const info = await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
return { success: true, messageId: info.messageId };
} catch (err) {
console.error('Email send error:', err.message);
throw err;
}
}


module.exports = { sendEmail };