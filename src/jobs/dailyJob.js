const cron = require('node-cron');
const forecasting = require('../services/forecasting');
const emailService = require('../services/emailService');


function scheduleDailyJob() {
  // Run at 01:00 UTC daily
  const task = cron.schedule('0 1 * * *', async () => {
    try {
      console.log('⏰ Running daily job...');
      const report = await forecasting.forecast({ horizonDays: 7 });
      await emailService.sendEmail({ 
        to: process.env.OWNER_EMAIL,
        subject: 'Daily Forecast Report', 
        text: JSON.stringify(report, null, 2) 
      });
      console.log('✓ Daily job completed');
    } catch (err) {
      console.error('✗ Daily job error:', err.message);
    }
  }, { timezone: 'UTC' });

  console.log('✓ Daily job scheduled at 01:00 UTC');
  return task;
}


module.exports = scheduleDailyJob;