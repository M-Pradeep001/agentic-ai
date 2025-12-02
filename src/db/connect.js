const mongoose = require('mongoose');


module.exports = async function connectDB(uri) {
  try {
    const mongoUri = uri || process.env.MONGO_URI;
    if (!mongoUri) {
      console.warn('⚠️ MONGO_URI not set');
      return;
    }
    await mongoose.connect(mongoUri, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    console.log('✓ MongoDB connected');
  } catch (err) {
    console.error('✗ MongoDB connection error:', err.message);
  }
};