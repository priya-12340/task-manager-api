const mongoose = require('mongoose');

// keeping this simple, no need to over-engineer a db connection helper
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('Failed to connect to MongoDB ->', err.message);
    // if db is down there's no point running the server
    process.exit(1);
  }
};

module.exports = connectDB;
