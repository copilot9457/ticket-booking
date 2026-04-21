const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  const dbName = process.env.DB_NAME || 'movie_booking';

  if (!uri) {
    throw new Error('Missing MONGO_URI. Please set it in your environment or .env file.');
  }

  try {
    await mongoose.connect(uri, { dbName });
    console.log(`MongoDB connected (${dbName})`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;

