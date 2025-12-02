require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/db/connect');
const setupRoutes = require('./src/api/routes');
const scheduleDailyJob = require('./src/jobs/dailyJob');

const app = express();

// Enable CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// Basic health check BEFORE DB
app.get('/health', (req, res) => res.json({ status: 'ok' }));

connectDB(process.env.MONGO_URI);
setupRoutes(app);
scheduleDailyJob();

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`✓ Server running on port ${port}`);
  console.log(`✓ Frontend: file:///c:/Users/HP/Downloads/KID/agent-app/frontend/index.html`);
});