const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      autoIndex: false,
      // helps with transient network issues
      retryWrites: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(
      `Database connection error: ${error.message}\n` +
        `Check MongoDB Atlas: network access/IP allowlist + credentials + URI.`,
    );
    process.exit(1);
  }
};

module.exports = connectDB;