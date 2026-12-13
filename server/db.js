const mongoose = require('mongoose');

let connecting = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (connecting) return connecting;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌  MONGO_URI is not set');
    throw new Error('MONGO_URI is not set');
  }

  connecting = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log(`✅  MongoDB connected: ${mongoose.connection.host}`))
    .catch((err) => {
      console.error('❌  MongoDB connection error:', err.message);
      throw err;
    })
    .finally(() => { connecting = null; });

  return connecting;
}

mongoose.connection.on('disconnected', () => console.warn('⚠️   MongoDB disconnected'));

module.exports = connectDB;
